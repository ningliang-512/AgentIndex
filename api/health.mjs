import { hasCache, sendJson } from './_lib.mjs';

export default function handler(req, res) {
  sendJson(res, 200, { ok: true, uptime: process.uptime(), hasCache: hasCache(), platform: 'vercel' });
}
