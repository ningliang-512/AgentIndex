import ModuleMeta from './ModuleMeta.jsx';
import { moduleMeta } from '../../lib/dashboardMeta.js';

export default function InsightPanel({ models, gateways }) {
  const verified = gateways.filter((gateway) => gateway.verified).length;
  const cheapest = [...models].sort((a, b) => a.input - b.input)[0];
  const signals = [
    { label: '高性价比模型', value: cheapest.name, detail: `输入 $${cheapest.input.toFixed(3)}/1M tokens`, percent: 92 },
    { label: '已公开资料中转站', value: `${verified}/${gateways.length}`, detail: '其余站点待复核', percent: Math.round((verified / gateways.length) * 100) },
    { label: '本周开源热度', value: '+12k', detail: '周涨星样例，非实时统计', percent: 74 },
  ];
  return (
    <section className="dashboard-module insight-panel span-5" id="signal" data-reveal>
      <div className="module-header"><span className="module-index">03</span><div><h2>今日信号</h2><p>从异常、性价比和可用度中提炼下一步。</p></div></div>
      <ModuleMeta source={moduleMeta['03'].source} frequency={moduleMeta['03'].frequency} tone="dark" />
      <div className="insight-list">
        {signals.map((signal, index) => (
          <article className="insight-item" key={signal.label} data-reveal data-reveal-delay={index * 80}>
            <div className="insight-top"><span>{signal.label}</span><strong>{signal.value}</strong></div>
            <div className="insight-meter" aria-hidden="true"><i style={{ width: `${signal.percent}%` }} /></div>
            <small>{signal.detail}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
