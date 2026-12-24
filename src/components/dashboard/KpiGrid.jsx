import ModuleMeta from './ModuleMeta.jsx';
import { moduleMeta } from '../../lib/dashboardMeta.js';

function formatNumber(value) {
  return value >= 1000 ? `${(value / 1000).toFixed(value >= 100000 ? 0 : 1)}k` : value.toString();
}

export default function KpiGrid({ models, projects, skills, news }) {
  const totalStars = projects.reduce((sum, project) => sum + project.stars, 0);
  const weeklyStars = projects.reduce((sum, project) => sum + project.weeklyStars, 0);
  const cheapest = [...models].sort((a, b) => a.input - b.input)[0];
  const priciest = [...models].sort((a, b) => b.input - a.input)[0];
  const ratio = priciest.input / cheapest.input;
  const cards = [
    { value: models.length, label: '模型价格条目', detail: '官方刊例价快照', tone: 'lime' },
    { value: `${formatNumber(totalStars)}★`, label: 'GitHub 总关注', detail: `周新增 ${formatNumber(weeklyStars)}`, tone: 'dark' },
    { value: skills.length, label: 'Skills 精选', detail: '分类筛选可用', tone: 'plain' },
    { value: `${Math.round(ratio)}×`, label: '输入价跨度', detail: `${priciest.name} / ${cheapest.name}`, tone: 'amber' },
    { value: news.length, label: '官方动态', detail: '按发布时间排序', tone: 'plain' },
    { value: '24h', label: '目标巡检周期', detail: '当前为静态快照', tone: 'lime' },
  ];
  return (
    <section className="dashboard-module span-12" data-reveal>
      <div className="module-header"><span className="module-index">01</span><div><h2>核心 KPI</h2><p>先看变化幅度，再决定深入哪个模块。</p></div></div>
      <ModuleMeta source={moduleMeta['01'].source} frequency={moduleMeta['01'].frequency} />
      <div className="kpi-grid">
        {cards.map((card, index) => (
          <article className={`kpi-card kpi-${card.tone}`} key={card.label} data-reveal data-reveal-delay={index * 50}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
            <small>{card.detail}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
