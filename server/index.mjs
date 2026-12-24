// AgentIndex 采集后端：静态托管 + /api/data + /api/refresh，单进程 Node 20。
// 生产运行目录为 dist/（index.mjs 位于 dist/server/），静态根 = dist/。
// 本地可用 STATIC_ROOT 指定静态目录。

import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as seed from './seed.mjs';
import { collectOnce } from './collect.mjs';

const PORT = Number(process.env.PORT || 8000);
const COLLECT_INTERVAL_MS = 20 * 60 * 1000; // 20 分钟自动采集一次
const STATIC_ROOT = process.env.STATIC_ROOT
  ? path.resolve(process.env.STATIC_ROOT)
  : path.resolve(fileURLToPath(new URL('../', import.meta.url)));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff': 'font/woff',
  '.woff2': 'font/woff2', '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/rss+xml; charset=utf-8',
};

function seedPayload() {
  return {
    models: seed.models, agentPlans: seed.agentPlans, relayPrices: seed.relayPrices,
    projects: seed.projects, skills: seed.skills, news: seed.news,
    gateways: seed.gateways, signals: seed.signals,
    meta: { updatedAt: null, startedAt: null, status: { pending: true, note: '首次采集中，当前为公开数据快照' } },
  };
}

let cache = null;
let collecting = null;

function runCollect() {
  if (collecting) return collecting;
  collecting = collectOnce().then((payload) => {
    cache = payload;
    return payload;
  }).catch((error) => {
    console.error('[collect] failed:', error?.message || error);
    if (!cache) cache = seedPayload();
    return cache;
  }).finally(() => { collecting = null; });
  return collecting;
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(body);
}

function serveStatic(req, res, pathname) {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let rel = pathname === '/' ? '/index.html' : pathname;
  let filename = path.resolve(STATIC_ROOT, `.${rel}`);
  if (filename !== path.resolve(STATIC_ROOT) && !filename.startsWith(STATIC_ROOT)) {
    res.writeHead(403).end();
    return;
  }
  fs.stat(filename, (err, info) => {
    if (err || !info.isFile()) {
      // SPA 回退：非资源路径返回 index.html
      const ext = path.extname(filename).toLowerCase();
      if (ext && MIME[ext]) { res.writeHead(404).end(); return; }
      const indexFile = path.join(STATIC_ROOT, 'index.html');
      fs.readFile(indexFile, (e2, data) => {
        if (e2) { res.writeHead(404).end(); return; }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        if (req.method === 'HEAD') res.end(); else res.end(data);
      });
      return;
    }
    const isAsset = /\/assets\//.test(rel);
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filename).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': isAsset ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(filename).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  if (pathname === '/api/data') {
    if (!cache) {
      runCollect();
      sendJson(res, 200, seedPayload());
      return;
    }
    sendJson(res, 200, cache);
    return;
  }
  if (pathname === '/api/refresh') {
    runCollect().then((payload) => sendJson(res, 200, payload)).catch(() => sendJson(res, 500, { error: 'collect failed' }));
    return;
  }
  if (pathname === '/api/health') {
    sendJson(res, 200, { ok: true, uptime: process.uptime(), hasCache: !!cache, staticRoot: STATIC_ROOT });
    return;
  }
  serveStatic(req, res, pathname);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`AgentIndex server listening on 0.0.0.0:${server.address().port} (static: ${STATIC_ROOT})`);
  runCollect();
  setInterval(runCollect, COLLECT_INTERVAL_MS).unref?.();
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
process.on('SIGINT', () => server.close(() => process.exit(0)));
