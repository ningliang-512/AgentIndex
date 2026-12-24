import { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { useLiveData } from '../lib/LiveDataContext.jsx';
import SectionHeader from './SectionHeader.jsx';


export default function GatewayDirectory({ onSubmit }) {
  const { gateways } = useLiveData();
  const types = ['全部', ...new Set(gateways.map((item) => item.type))];
  const [type, setType] = useState('全部');
  const [protocol, setProtocol] = useState('全部协议');
  const [query, setQuery] = useState('');
  const [openName, setOpenName] = useState(null);

  const visible = useMemo(() => gateways.filter((item) => (type === '全部' || item.type === type) && (protocol === '全部协议' || item.protocol === protocol) && `${item.name} ${item.description} ${item.region}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => Number(b.verified) - Number(a.verified) || a.name.localeCompare(b.name)), [type, protocol, query]);

  return (
    <section className="section container gateway-section" id="gateways">
      <SectionHeader index="05" eyebrow="API GATEWAY DIRECTORY" title="一个入口，找到合适的中转服务。" description="按服务类型与调用协议整理，不以来路不明的低价作为推荐依据。" action="提交中转站" onAction={onSubmit} />
      <div className="gateway-controls">
        <div className="tabs gateway-tabs" role="tablist" aria-label="中转站类型">{types.map((item) => <button type="button" role="tab" aria-selected={type === item} className={type === item ? 'active' : ''} onClick={() => setType(item)} key={item}>{item}</button>)}</div>
        <div className="toolbar-actions"><label className="select-wrap protocol-select"><span className="sr-only">按协议筛选</span><select value={protocol} onChange={(event) => setProtocol(event.target.value)}><option>全部协议</option><option>OpenAI 兼容</option></select></label><label className="inline-search gateway-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索服务或地区" aria-label="搜索中转站" /></label></div>
      </div>
      <div className="gateway-grid">
        {visible.map((item, index) => <article className="gateway-card" key={item.name}>
          <div className="gateway-card-top"><span className="gateway-logo">{item.name.slice(0, 1)}</span><span className={`verification-badge ${item.verified ? 'verified' : ''}`}>{item.verified ? <CheckCircle2 size={12} /> : null}{item.status}</span></div>
          <div className="gateway-title"><h3>{item.name}</h3><ArrowUpRight size={18} /></div>
          <p>{item.description}</p>
          <div className="gateway-tags"><span>{item.type}</span><span>{item.region}</span></div>
          <dl><div><dt>调用协议</dt><dd>{item.protocol}</dd></div><div><dt>计费方式</dt><dd>{item.billing}</dd></div><div><dt>模型范围</dt><dd>{item.models}</dd></div><div><dt>站点延迟</dt><dd>{item.latencyMs == null ? '未测' : item.reachable ? `${item.latencyMs} ms` : '不可达'}</dd></div></dl>
          <span className="gateway-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <button type="button" className="gateway-detail-btn" onClick={() => setOpenName(openName === item.name ? null : item.name)} aria-expanded={openName === item.name}>{openName === item.name ? '收起详情' : '查看详情'}</button>
          {openName === item.name && <div className="gateway-detail">
            <p>验证状态：{item.status}{item.verified ? '（已核验公开资料）' : '（未核验，接入前自行核对价格与日志策略）'}</p>
            <p>站点状态：{item.latencyMs == null ? '未测' : item.reachable ? `可达 · ${item.latencyMs} ms（Netlify 服务器实测，非本地延迟）` : '当前不可达'}</p>
            <p>计费：{item.billing} · 协议：{item.protocol} · 模型：{item.models} · 地区：{item.region}</p>
            <a href={item.url} target="_blank" rel="noreferrer">访问官网<ArrowUpRight size={14} /></a>
          </div>}
        </article>)}
      </div>
      {visible.length === 0 && <div className="empty-state gateway-empty">没有匹配的服务，请调整筛选条件。</div>}
      <div className="gateway-note"><ShieldAlert size={17} /><p><strong>安全提示</strong> “目录整理”不等于平台背书或可用性认证。请勿向未核验服务提交主力 API Key、敏感数据或大额预付款；接入前请自行核对价格、日志策略与服务条款。</p><span>排序：公开资料优先，其余按名称</span></div>
    </section>
  );
}
