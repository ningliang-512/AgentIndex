import { runCollect, jsonResponse } from './_lib.mjs';

export default async () => {
  try {
    return jsonResponse(200, await runCollect(true));
  } catch (error) {
    return jsonResponse(500, { error: 'collect failed', detail: error?.message || String(error) });
  }
};
