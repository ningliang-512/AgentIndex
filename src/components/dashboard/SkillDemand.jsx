import ModuleMeta from './ModuleMeta.jsx';
import { moduleMeta } from '../../lib/dashboardMeta.js';

export default function SkillDemand({ skills }) {
  const demand = skills.reduce((map, skill) => {
    map[skill.category] = (map[skill.category] || 0) + skill.uses;
    return map;
  }, {});
  const rows = Object.entries(demand).sort((a, b) => b[1] - a[1]);
  const max = Math.max(...rows.map(([, value]) => value));
  return (
    <section className="dashboard-module span-5" data-reveal>
      <div className="module-header"><span className="module-index">05</span><div><h2>技能需求</h2><p>Agent 最常调用的能力方向。</p></div></div>
      <ModuleMeta source={moduleMeta['05'].source} frequency={moduleMeta['05'].frequency} />
      <div className="demand-list">
        {rows.map(([category, value], index) => (
          <div className="demand-row" key={category} data-reveal data-reveal-delay={index * 70}>
            <div className="demand-head"><span>{category}</span><strong>{(value / 1000).toFixed(1)}k</strong></div>
            <div className="demand-track" aria-hidden="true"><i style={{ width: `${Math.max(8, value / max * 100)}%` }} /></div>
          </div>
        ))}
      </div>
      <p className="module-footnote">需求热度为编辑演示指标，生产口径将结合下载量与调用量。</p>
    </section>
  );
}
