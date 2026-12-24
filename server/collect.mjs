// 采集编排：GitHub 总星数（REST API）+ 周涨星（快照差值）+ 官方新闻（RSS）。
// 失败不抛出，回退到种子数据并在 meta.status 中标注，保证接口始终可用。

import * as seed from './seed.mjs';
import { parseFeed, parseRss2Json } from './feed.mjs';
import { recordToday, getWeeklyBaseline } from './store.mjs';
import { translateNews } from './translate.mjs';

const GITHUB_TIMEOUT = 15000;
const FEED_TIMEOUT = 12000;
const NEWS_LIMIT = 12;

// 新闻源列表：实现时逐项验证；任一失败则该源回退到种子新闻。
// Anthropic 无官方 RSS（anthropic.com/rss.xml 为 404，2026-12-24 核实），
// 使用社区维护的镜像 feed，主源失败自动切备源。
const NEWS_FEEDS = [
  { urls: ['https://blog.google/technology/ai/rss/', 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fblog.google%2Ftechnology%2Fai%2Frss%2F'], source: 'Google', category: '模型动态' },
  { urls: ['https://openai.com/news/rss.xml', 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fopenai.com%2Fnews%2Frss.xml'], source: 'OpenAI', category: '产品发布' },
  { urls: [
      'https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_anthropic_news.xml',
      'https://raw.githubusercontent.com/taobojlen/anthropic-rss-feed/main/anthropic_news_rss.xml',
    ], source: 'Anthropic', category: 'Agent 生态' },
  { urls: [
      'https://huggingface.co/blog/feed.xml',
      // 官方 feed 在国内/云端出口多次连接超时（2026-12-24 实测），rss2json 代理作备源。
      'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fhuggingface.co%2Fblog%2Ffeed.xml',
    ], source: 'Hugging Face', category: '开源生态' },
];

async function fetchText(url, { timeoutMs = FEED_TIMEOUT, headers = {} } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AgentIndex-Bot/1.0; +https://37l5bj3m7esw8nujk3t.traesite.cn)',
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
        ...headers,
      },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

// 网络抖动 / 429 / 5xx 时重试一次（HF feed 曾在云端 fetch failed）。
async function fetchTextRetry(url, options = {}) {
  try {
    return await fetchText(url, options);
  } catch (error) {
    // 只对 429/5xx 重试；超时已等满，再重试只会拖慢整轮采集。
    if (!(/HTTP (429|5\d\d)/.test(error.message) || error.message === 'fetch failed')) throw error;
    await new Promise((r) => setTimeout(r, 900));
    return fetchText(url, options);
  }
}

async function githubStars(repo) {
  const headers = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const text = await fetchText(`https://api.github.com/repos/${repo}`, { headers, timeoutMs: GITHUB_TIMEOUT });
  const json = JSON.parse(text);
  if (typeof json.stargazers_count !== 'number') throw new Error('missing stargazers_count');
  return json.stargazers_count;
}

async function collectProjects() {
  const snapshot = {};
  const projects = await Promise.all(seed.projects.map(async (p) => {
    try {
      const stars = await githubStars(p.repo);
      snapshot[p.repo] = stars;
      const baseline = await getWeeklyBaseline(p.repo, 7);
      let weeklyStars = p.weeklyStars;
      let weeklyGrowth = p.weeklyGrowth;
      let weeklySampling = true;
      if (baseline != null && baseline > 0) {
        weeklyStars = Math.max(0, stars - baseline);
        weeklyGrowth = Number(((weeklyStars / baseline) * 100).toFixed(1));
        weeklySampling = false;
      }
      return { ...p, stars, weeklyStars, weeklyGrowth, live: true, weeklySampling };
    } catch {
      return { ...p, live: false, weeklySampling: false };
    }
  }));
  const written = Object.keys(snapshot).length > 0 ? await recordToday(snapshot) : false;
  const liveCount = projects.filter((p) => p.live).length;
  return { projects, snapshotWritten: written, liveCount };
}

async function collectNews() {
  const sources = [];
  const liveItems = [];
  await Promise.all(NEWS_FEEDS.map(async (feed) => {
    let lastError = null;
    for (const url of feed.urls) {
      try {
        const body = await fetchTextRetry(url);
        const parsed = body.trimStart().startsWith('{')
          ? parseRss2Json(body, { source: feed.source, category: feed.category })
          : parseFeed(body, { source: feed.source, category: feed.category });
        const items = parsed.slice(0, 30);
        if (!items.length) throw new Error('empty feed');
        sources.push({ source: feed.source, ok: true, count: items.length, via: new URL(url).hostname });
        liveItems.push(...items);
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
      }
    }
    if (lastError) sources.push({ source: feed.source, ok: false, error: lastError.message });
  }));
  // 去重（按 url 或 title）
  const seen = new Set();
  const deduped = [];
  for (const item of liveItems) {
    const key = item.url || item.title;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }
  deduped.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  // 合并种子新闻（live 在前），补齐数量
  const seedItems = seed.news.map((n) => ({ ...n, live: false }));
  const combined = [...deduped, ...seedItems].filter((item, idx, arr) => {
    const k = item.url || item.title;
    return arr.findIndex((x) => (x.url || x.title) === k) === idx;
  });
  const selected = combined.slice(0, NEWS_LIMIT).map((item, idx) => ({ ...item, id: idx + 1, featured: idx === 0 }));
  const { items: news, status: translation } = await translateNews(selected);
  const liveCount = deduped.length;
  return { news, sources, liveCount, translation };
}

async function collectSkills() {
  const skills = await Promise.all(seed.skills.map(async (s) => {
    const repo = (s.url.match(/github\.com\/([\w.-]+\/[\w.-]+)/) || [])[1];
    if (!repo) return { ...s, live: false };
    try {
      const stars = await githubStars(repo);
      const baseline = await getWeeklyBaseline(`skill:${repo}`, 7);
      await recordToday({ [`skill:${repo}`]: stars });
      const growth = baseline > 0 ? Number((((stars - baseline) / baseline) * 100).toFixed(1)) : null;
      return { ...s, stars, growth, live: true };
    } catch { return { ...s, live: false }; }
  }));
  return { skills, liveCount: skills.filter((s) => s.live).length };
}

async function collectGateways() {
  const gateways = await Promise.all(seed.gateways.map(async (g) => {
    const started = Date.now();
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(g.url, { method: 'GET', redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AgentIndex-Bot/1.0)' } });
      clearTimeout(timer);
      await res.body?.cancel().catch(() => {});
      return { ...g, latencyMs: Date.now() - started, reachable: res.status < 500, httpStatus: res.status };
    } catch { return { ...g, latencyMs: null, reachable: false }; }
  }));
  return { gateways, liveCount: gateways.filter((g) => g.reachable).length };
}

export async function collectOnce() {
  const startedAt = new Date().toISOString();
  const [projectResult, newsResult, skillResult, gatewayResult] = await Promise.all([collectProjects(), collectNews(), collectSkills(), collectGateways()]);
  const meta = {
    updatedAt: new Date().toISOString(),
    startedAt,
    status: {
      github: projectResult.liveCount > 0 ? 'live' : 'snapshot',
      githubLiveCount: projectResult.liveCount,
      githubTotal: seed.projects.length,
      snapshotWritten: projectResult.snapshotWritten,
      news: newsResult.sources,
      newsLiveCount: newsResult.liveCount,
      newsTranslation: newsResult.translation,
      skillsLiveCount: skillResult.liveCount,
      skillsTotal: seed.skills.length,
      gatewaysReachable: gatewayResult.liveCount,
      gatewaysTotal: seed.gateways.length,
    },
  };
  return {
    models: seed.models,
    agentPlans: seed.agentPlans,
    relayPrices: seed.relayPrices,
    projects: projectResult.projects,
    skills: skillResult.skills,
    news: newsResult.news,
    gateways: gatewayResult.gateways,
    signals: seed.signals,
    priceHistory: seed.priceHistory,
    meta,
  };
}

export { NEWS_FEEDS };
