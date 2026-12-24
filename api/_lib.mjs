// Vercel Serverless 适配层：复用 server/collect.mjs 的采集逻辑。
// 模块级缓存随函数实例存活；CDN 层另有 s-maxage 缓存兜底冷启动。
import { collectOnce } from '../server/collect.mjs';

const TTL_MS = 20 * 60 * 1000;
let cache = null;
let cachedAt = 0;
let collecting = null;

export function runCollect(force = false) {
  if (!force && cache && Date.now() - cachedAt < TTL_MS) return Promise.resolve(cache);
  if (collecting) return collecting;
  collecting = collectOnce()
    .then((payload) => { cache = payload; cachedAt = Date.now(); return payload; })
    .finally(() => { collecting = null; });
  return collecting;
}

export function hasCache() { return !!cache; }

export function sendJson(res, status, obj, cacheControl = 'no-store') {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheControl);
  res.end(JSON.stringify(obj));
}
