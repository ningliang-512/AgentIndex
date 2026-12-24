import { hasCache, jsonResponse } from './_lib.mjs';

export default async () => jsonResponse(200, { ok: true, uptime: process.uptime(), hasCache: hasCache(), platform: 'netlify' });
