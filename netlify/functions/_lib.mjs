// Netlify Functions 适配层：复用 server/collect.mjs，模块级缓存 + CDN 缓存。
import { collectOnce } from '../../server/collect.mjs';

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

export function jsonResponse(status, obj, cacheControl = 'no-store') {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cacheControl },
  });
}
