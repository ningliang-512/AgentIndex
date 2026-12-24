import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { projects as seedProjects, news as seedNews, skills as seedSkills, gateways as seedGateways, priceHistory as seedPriceHistory } from '../data.js';
import { fetchLiveData, triggerRefresh } from './api.js';

const LiveDataContext = createContext(null);
const POLL_MS = 5 * 60 * 1000; // 客户端每 5 分钟拉一次最新缓存

export function LiveDataProvider({ children }) {
  const [projects, setProjects] = useState(seedProjects);
  const [skills, setSkills] = useState(seedSkills);
  const [gateways, setGateways] = useState(seedGateways);
  const [news, setNews] = useState(seedNews);
  const [priceHistory, setPriceHistory] = useState(seedPriceHistory || []);
  const [meta, setMeta] = useState(null);
  const [lang, setLangState] = useState(() => localStorage.getItem('agentindex-lang') || 'zh');
  const setLang = (v) => { setLangState(v); localStorage.setItem('agentindex-lang', v); };
  const [loading, setLoading] = useState(true);
  const [lastError, setLastError] = useState(null);
  const timer = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await fetchLiveData();
      if (Array.isArray(data.projects) && data.projects.length) setProjects(data.projects);
      if (Array.isArray(data.skills) && data.skills.length) setSkills(data.skills);
      if (Array.isArray(data.gateways) && data.gateways.length) setGateways(data.gateways);
      if (Array.isArray(data.news) && data.news.length) setNews(data.news);
      if (Array.isArray(data.priceHistory)) setPriceHistory(data.priceHistory);
      setMeta(data.meta || null);
      setLastError(null);
      return true;
    } catch (error) {
      setLastError(error.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    let refreshError = null;
    try { await triggerRefresh(); } catch (error) { refreshError = error; }
    const loaded = await load();
    if (loaded && !refreshError) return { ok: true };
    return { ok: false, error: refreshError?.message || '数据拉取失败' };
  }, [load]);

  useEffect(() => {
    load();
    timer.current = setInterval(load, POLL_MS);
    return () => clearInterval(timer.current);
  }, [load]);

  const value = useMemo(
    () => ({ projects, skills, gateways, news, priceHistory, meta, lang, setLang, loading, lastError, refresh }),
    [projects, skills, gateways, news, priceHistory, meta, lang, setLang, loading, lastError, refresh],
  );

  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}

export function useLiveData() {
  const ctx = useContext(LiveDataContext);
  if (!ctx) throw new Error('useLiveData 必须在 LiveDataProvider 内使用');
  return ctx;
}
