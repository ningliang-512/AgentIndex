import ModuleMeta from './ModuleMeta.jsx';
import { moduleMeta } from '../../lib/dashboardMeta.js';

export default function PricePulse({ models }) {
  const sorted = [...models].sort((a, b) => b.input - a.input);
  const maxInput = Math.max(...models.map((model) => model.input));
  return (
    <section className="dashboard-module span-7" id="price-pulse" data-reveal>
      <div className="module-header"><span className="module-index">02</span><div><h2>价格脉冲</h2><p>以 1M tokens 为统一单位，比较输入与输出成本。</p></div><span className="module-tag">USD</span></div>
      <ModuleMeta source={moduleMeta['02'].source} frequency={moduleMeta['02'].frequency} />
      <div className="price-bars">
        {sorted.map((model, index) => (
          <div className="price-bar-row" key={model.id} data-reveal data-reveal-delay={index * 70}>
            <div className="price-bar-head"><strong>{model.name}</strong><span>{model.provider}</span></div>
            <div className="price-bar-track" aria-label={`${model.name} 输入价占比`}><i style={{ width: `${Math.max(6, model.input / maxInput * 100)}%` }} /><b style={{ width: `${Math.max(4, model.output / maxInput * 100)}%` }} /></div>
            <div className="price-bar-values"><span>输入 ${model.input.toFixed(model.input < 1 ? 3 : 0)}</span><span>输出 ${model.output.toFixed(model.output < 1 ? 3 : 0)}</span></div>
          </div>
        ))}
      </div>
      <p className="module-footnote">CNY 换算仅用于横向比较；不含缓存、批量与阶梯折扣。</p>
    </section>
  );
}
