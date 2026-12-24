// 新闻中文翻译：MyMemory 公共接口 + TMPDIR 缓存。
// 翻译失败时保留原文，由前端使用 titleZh / summaryZh 的回退值展示。

import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const TRANSLATE_TIMEOUT = 10000;
const MAX_CACHE_ENTRIES = 500;
const cacheFile = path.join(os.tmpdir(), 'agentindex', 'news-translations.json');
let cache;
let dirty = false;

function hasChinese(text) {
  return /[\u3400-\u9fff]/.test(text || '');
}

function cacheKey(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

async function loadCache() {
  if (cache) return cache;
  cache = new Map();
  try {
    const data = JSON.parse(await fs.readFile(cacheFile, 'utf8'));
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'string') cache.set(key, value);
    }
  } catch {
    // 首次运行或实例重建后没有缓存，直接重新翻译。
  }
  return cache;
}

async function saveCache() {
  if (!dirty || !cache) return;
  try {
    while (cache.size > MAX_CACHE_ENTRIES) cache.delete(cache.keys().next().value);
    await fs.mkdir(path.dirname(cacheFile), { recursive: true });
    await fs.writeFile(cacheFile, JSON.stringify(Object.fromEntries(cache)), 'utf8');
    dirty = false;
  } catch {
    // 缓存不可写不影响本次翻译结果。
  }
}

function decodeEntities(text) {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

async function requestMyMemory(text) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh-CN`;
  const response = await fetch(url, { signal: AbortSignal.timeout(TRANSLATE_TIMEOUT) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  if (Number(data.responseStatus) !== 200 || typeof data.responseData?.translatedText !== 'string') {
    throw new Error(data.responseDetails || `translation status ${data.responseStatus}`);
  }
  const translated = decodeEntities(data.responseData.translatedText).trim();
  if (!translated || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated)) {
    throw new Error('empty or limited translation');
  }
  return translated;
}

// MyMemory 免费额度耗尽/不可用时的备源（非官方接口，仅作兜底）。
async function requestGoogle(text) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AgentIndex-Bot/1.0)' },
    signal: AbortSignal.timeout(TRANSLATE_TIMEOUT),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  const translated = (Array.isArray(data?.[0]) ? data[0] : [])
    .map((seg) => (Array.isArray(seg) ? seg[0] || '' : ''))
    .join('')
    .trim();
  if (!translated) throw new Error('empty translation');
  return decodeEntities(translated);
}

async function requestOpenRouter(text) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('no openrouter key');
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'openrouter/free',
      messages: [{ role: 'user', content: `把下面英文标题翻译成简体中文，只输出译文：${text}` }],
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`openrouter ${res.status}`);
  const data = await res.json();
  const out = data?.choices?.[0]?.message?.content?.trim();
  if (!out) throw new Error('openrouter empty');
  return out;
}

async function requestTranslation(text) {
  try {
    return await requestMyMemory(text);
  }
  catch {
    try { return await requestGoogle(text); }
    catch { return requestOpenRouter(text); }
  }
}

export async function translateNews(items) {
  const store = await loadCache();
  const status = { provider: 'MyMemory+Google+OpenRouter', total: items.length, localized: 0, fallback: 0, translatedFields: 0, cacheHits: 0, failures: 0 };
  const results = new Array(items.length);
  let cursor = 0;
  let unavailable = false;

  async function localize(text) {
    if (!text || hasChinese(text)) return text || '';
    const key = cacheKey(text);
    if (store.has(key)) {
      status.cacheHits += 1;
      return store.get(key);
    }
    if (unavailable) return null;
    try {
      const translated = await requestTranslation(text);
      store.set(key, translated);
      dirty = true;
      status.translatedFields += 1;
      return translated;
    } catch {
      status.failures += 1;
      // 连续失败达到阈值后本次采集不再逐条等待超时。
      if (status.failures >= 3) unavailable = true;
      return null;
    }
  }

  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      const item = items[index];
      const [titleZh, summaryZh] = await Promise.all([localize(item.title), localize(item.summary)]);
      const complete = titleZh != null && summaryZh != null;
      if (complete) status.localized += 1;
      else status.fallback += 1;
      results[index] = {
        ...item,
        titleZh: titleZh || item.title,
        summaryZh: summaryZh || item.summary,
        translation: complete ? 'zh-CN' : titleZh == null && summaryZh == null ? 'original' : 'partial',
      };
    }
  }

  await Promise.all(Array.from({ length: Math.min(3, items.length) }, worker));
  await saveCache();
  status.available = !unavailable;
  return { items: results, status };
}
