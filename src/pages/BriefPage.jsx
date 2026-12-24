import { useLiveData } from '../lib/LiveDataContext.jsx';

export default function BriefPage() {
  const { news, projects, skills, gateways, priceHistory, lang } = useLiveData();
  const today = new Date().toISOString().slice(0, 10);
  const topNews = news.slice(0, 5);
  const topProjects = [...projects].sort((a, b) => (b.growth || 0) - (a.growth || 0)).slice(0, 3);
  const topSkills = [...skills].sort((a, b) => (b.stars || 0) - (a.stars || 0)).slice(0, 3);
  const fastGateways = [...gateways].filter((g) => g.latencyMs != null).sort((a, b) => a.latencyMs - b.latencyMs).slice(0, 3);
  const latest = priceHistory?.[priceHistory.length - 1];
  return (
    <main className="section container brief-page">
      <p className="brief-eyebrow">DAILY BRIEF · {today}</p>
      <h1 className="brief-title">今日 AI 简报</h1>
      <section className="brief-block"><h2>重要动态</h2>
        {topNews.map((n) => <a key={n.id} className="brief-row" href={n.url} target="_blank" rel="noreferrer"><span>{n.source}</span><strong>{lang === 'en' ? n.title : (n.titleZh || n.title)}</strong><time>{n.date}</time></a>)}
      </section>
      <section className="brief-block"><h2>模型输出价（USD / 1M）{latest ? ` · ${latest.date}` : ''}</h2>
        {latest && Object.entries(latest.prices).map(([name, price]) => <div key={name} className="brief-row"><span>价格</span><strong>{name}</strong><span className="numeric">${price}</span></div>)}
      </section>
      <section className="brief-block"><h2>开源动能</h2>
        {topProjects.map((p) => <a key={p.name} className="brief-row" href={p.url} target="_blank" rel="noreferrer"><span>GitHub</span><strong>{p.name}</strong><span className="numeric">{p.stars ? `${(p.stars / 1000).toFixed(1)}k ★` : ''}</span></a>)}
        {topSkills.map((s) => <a key={s.name} className="brief-row" href={s.url} target="_blank" rel="noreferrer"><span>Skill</span><strong>{s.name}</strong><span className="numeric">{s.stars ? `${(s.stars / 1000).toFixed(1)}k ★` : ''}</span></a>)}
      </section>
      <section className="brief-block"><h2>中转站延迟（站点实测）</h2>
        {fastGateways.map((g) => <div key={g.name} className="brief-row"><span>延迟</span><strong>{g.name}</strong><span className="numeric">{g.latencyMs} ms</span></div>)}
      </section>
      <p className="brief-foot">数据来自 AgentIndex 实时采集 · <a href="/rss.xml">RSS 订阅</a></p>
    </main>
  );
}
