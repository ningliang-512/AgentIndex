import { runCollect, sendJson } from './_lib.mjs';

export default async function handler(req, res) {
  try {
    const payload = await runCollect(true);
    sendJson(res, 200, payload);
  } catch (error) {
    sendJson(res, 500, { error: 'collect failed', detail: error?.message || String(error) });
  }
}
