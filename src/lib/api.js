// 采集后端 API 客户端。失败由调用方兜底为静态种子数据。

async function request(path, options = {}) {
  const res = await fetch(path, { cache: 'no-store', ...options });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function fetchLiveData() {
  return request('/api/data');
}

export function triggerRefresh() {
  return request('/api/refresh', { method: 'POST' });
}
