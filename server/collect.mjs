// 采集编排：GitHub 总星数（REST API）+ 周涨星（快照差值）+ 官方新闻（RSS）。
// 失败不抛出，回退到种子数据并在 meta.status 中标注，保证接口始终可用。

import * as seed from './seed.mjs';
import { parseFeed } from './feed.mjs';
import { recordToday, getWeeklyBaseline } from './store.mjs';
import { translateNews } from './translate.mjs';

const GITHUB_TIMEOUT = 15000;
const FEED_TIMEOUT = 12000;
const NEWS_LIMIT = 12;

// 新闻源列表：实现时逐项验证；任一失败则该源回退到种子新闻。
const NEWS_FEEDS = [
  { url: 'https://blog.google/technology/ai/rss/', source: 'Google', category: '模型动态' },
  { url: 'https://openai.com/news/rss.xml', source: 'OpenAI', category: '产品发布' },
  { url: 'https://www.anthropic.com/rss.xml', source: 'Anthropic', category: 'Agent 生态' },
  { url: 'https://huggingface.co/blog/feed.xml', source: 'Hugging Face', category: '开源生态' },
];

async function fetchText(url, { timeoutMs = FEED_TIMEOUT, headers = {} } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AgentIndex-Bot/1.0 (+https://37l5bj3m7esw8nujk3t.traesite.cn)', ...headers },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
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
    try {
      const xml = await fetchText(feed.url);
      const items = parseFeed(xml, { source: feed.source, category: feed.category }).slice(0, 30);
      sources.push({ source: feed.source, ok: true, count: items.length });
      liveItems.push(...items);
    } catch (error) {
      sources.push({ source: feed.source, ok: false, error: error.message });
    }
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

export async function collectOnce() {
  const startedAt = new Date().toISOString();
  const [projectResult, newsResult] = await Promise.all([collectProjects(), collectNews()]);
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
    },
  };
  return {
    models: seed.models,
    agentPlans: seed.agentPlans,
    relayPrices: seed.relayPrices,
    projects: projectResult.projects,
    skills: seed.skills,
    news: newsResult.news,
    gateways: seed.gateways,
    signals: seed.signals,
    meta,
  };
}

export { NEWS_FEEDS };
