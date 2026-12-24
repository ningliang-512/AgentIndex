import { CheckCircle2, ShieldAlert } from 'lucide-react';
import ModuleMeta from './ModuleMeta.jsx';
import { moduleMeta } from '../../lib/dashboardMeta.js';

export default function GatewayMatrix({ gateways }) {
  return (
    <section className="dashboard-module span-5" data-reveal>
      <div className="module-header"><span className="module-index">07</span><div><h2>中转服务矩阵</h2><p>公开资料与待复核状态一目了然。</p></div></div>
      <ModuleMeta source={moduleMeta['07'].source} frequency={moduleMeta['07'].frequency} />
      <div className="gateway-matrix">
        {gateways.map((gateway, index) => (
          <div className={`gateway-matrix-item ${gateway.verified ? 'is-verified' : ''}`} key={gateway.name} data-reveal data-reveal-delay={index * 45}>
            <span className="matrix-icon">{gateway.verified ? <CheckCircle2 size={13} /> : <ShieldAlert size={13} />}</span>
            <div><strong>{gateway.name}</strong><small>{gateway.type} · {gateway.region}</small></div>
            <span className="matrix-status">{gateway.verified ? '公开资料' : '待复核'}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
