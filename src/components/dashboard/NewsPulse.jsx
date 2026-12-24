import { ArrowUpRight } from 'lucide-react';
import ModuleMeta from './ModuleMeta.jsx';
import { moduleMeta } from '../../lib/dashboardMeta.js';

export default function NewsPulse({ news }) {
  return (
    <section className="dashboard-module span-7" data-reveal>
      <div className="module-header"><span className="module-index">06</span><div><h2>官方信号流</h2><p>优先追踪主流 AI 与 Agent 官方发布。</p></div></div>
      <ModuleMeta source={moduleMeta['06'].source} frequency={moduleMeta['06'].frequency} />
      <div className="news-pulse-list">
        {news.slice(0, 5).map((item, index) => (
          <a className="news-pulse-row" href={item.url} target="_blank" rel="noreferrer" key={item.id} data-reveal data-reveal-delay={index * 55}>
            <span className="pulse-date"><strong>{item.date.slice(-2)}</strong><small>{item.date.slice(5, 7)}月</small></span>
            <span className="pulse-line" aria-hidden="true" />
            <span className="pulse-main"><span className="pulse-meta">{item.source} · {item.category}</span><strong>{item.titleZh || item.title}</strong></span>
            <ArrowUpRight size={15} />
          </a>
        ))}
      </div>
    </section>
  );
}
