import { runCollect, jsonResponse } from './_lib.mjs';

export default async () => {
  try {
    const payload = await runCollect(false);
    return jsonResponse(200, payload, 'public, s-maxage=600, stale-while-revalidate=1800');
  } catch (error) {
    return jsonResponse(500, { error: 'collect failed', detail: error?.message || String(error) });
  }
};
