import { runCollect, sendJson } from './_lib.mjs';

export default async function handler(req, res) {
  try {
    const payload = await runCollect(false);
    sendJson(res, 200, payload, 'public, s-maxage=600, stale-while-revalidate=1800');
  } catch (error) {
    sendJson(res, 500, { error: 'collect failed', detail: error?.message || String(error) });
  }
}
