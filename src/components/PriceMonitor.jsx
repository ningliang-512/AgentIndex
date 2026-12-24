import { useMemo, useState } from 'react';
import { ArrowDownUp, ArrowUpRight, Check, ChevronDown, Search } from 'lucide-react';
import { agentPlans, models, relayPrices, signals } from '../data.js';
import SectionHeader from './SectionHeader.jsx';

const tabs = [
  { id: 'models', label: '大模型', count: models.length },
  { id: 'agents', label: 'Agent 产品', count: agentPlans.length },
  { id: 'relays', label: 'API 中转', count: relayPrices.length },
];

function PriceValue({ value, currency }) {
  if (typeof value !== 'number') return value;
  const converted = currency === 'CNY' ? value * 7.2 : value;
  const digits = converted < 1 ? 3 : converted < 10 ? 2 : 0;
  return <span className="numeric price-value">{currency === 'CNY' ? '¥' : '$'}{converted.toFixed(digits)}</span>;
}

export default function PriceMonitor({ onMethodology }) {
  const [tab, setTab] = useState('models');
  const [currency, setCurrency] = useState('USD');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ key: 'input', direction: 'asc' });

  const rows = useMemo(() => {
    const source = tab === 'models' ? models : tab === 'agents' ? agentPlans : relayPrices;
    const filtered = source.filter((item) => `${item.provider} ${item.name} ${item.note || item.level || item.protocol}`.toLowerCase().includes(query.toLowerCase()));
    if (tab === 'relays') return filtered;
    return [...filtered].sort((a, b) => {
      const aValue = a[sort.key] ?? a.input ?? a.price;
      const bValue = b[sort.key] ?? b.input ?? b.price;
      if (typeof aValue === 'string') return sort.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      return sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
    });
  }, [tab, query, sort]);

  const switchTab = (next) => {
    setTab(next);
    setQuery('');
    setSort({ key: next === 'agents' ? 'price' : 'input', direction: 'asc' });
  };

  const changeSort = (key) => setSort((current) => ({ key, direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc' }));

  return (
    <section className="section container" id="pricing">
      <SectionHeader index="01" eyebrow="PRICE WATCH" title="同一项能力，不同的价格。" description="官方刊例价横向对比，把选型成本算清楚。" action="查看计价口径" onAction={onMethodology} />
      <div className="pricing-layout">
        <div className="data-card pricing-card">
          <div className="card-toolbar pricing-toolbar">
            <div className="tabs" role="tablist" aria-label="价格类型">
              {tabs.map((item) => <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} className={tab === item.id ? 'active' : ''} onClick={() => switchTab(item.id)}>{item.label}<sup>{item.count}</sup></button>)}
            </div>
            <div className="toolbar-actions">
              <label className="inline-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="筛选名称" aria-label="筛选价格条目" /></label>
              {tab !== 'relays' && <button className="currency-switch" type="button" onClick={() => setCurrency((value) => value === 'USD' ? 'CNY' : 'USD')} aria-label="切换价格币种"><span className={currency === 'USD' ? 'active' : ''}>USD</span><span className={currency === 'CNY' ? 'active' : ''}>CNY</span></button>}
            </div>
          </div>
          <div className="table-scroll">
            {tab === 'models' && (
              <table className="data-table price-table">
                <thead><tr><th>模型 / 提供方</th><th><button onClick={() => changeSort('input')}>输入 / 1M tokens<ArrowDownUp size={12} /></button></th><th><button onClick={() => changeSort('output')}>输出 / 1M tokens<ArrowDownUp size={12} /></button></th><th>上下文</th><th>适用场景</th><th><span className="sr-only">来源</span></th></tr></thead>
                <tbody>{rows.map((item) => <tr key={item.id}><td><div className="entity-cell"><span className={`provider-mark provider-${item.provider.toLowerCase()}`}>{item.provider.slice(0, 1)}</span><div><strong>{item.name}</strong><span>{item.provider}</span></div></div></td><td><PriceValue value={item.input} currency={currency} /></td><td><PriceValue value={item.output} currency={currency} /></td><td><span className="mono-badge">{item.context}</span></td><td><span className="muted-cell">{item.note}</span></td><td><a className="row-link" href={item.url} target="_blank" rel="noreferrer" aria-label={`查看 ${item.name} 官方价格`}><ArrowUpRight size={16} /></a></td></tr>)}</tbody>
              </table>
            )}
            {tab === 'agents' && (
              <table className="data-table price-table">
                <thead><tr><th>产品 / 提供方</th><th><button onClick={() => changeSort('price')}>订阅价格<ArrowDownUp size={12} /></button></th><th>计费周期</th><th>档位</th><th>核心用途</th><th><span className="sr-only">来源</span></th></tr></thead>
                <tbody>{rows.map((item) => <tr key={item.id}><td><div className="entity-cell"><span className={`provider-mark provider-${item.provider.toLowerCase()}`}>{item.provider.slice(0, 1)}</span><div><strong>{item.name}</strong><span>{item.provider}</span></div></div></td><td><PriceValue value={item.price} currency={currency} /></td><td>每{item.cycle}</td><td><span className="mono-badge">{item.level}</span></td><td><span className="muted-cell">{item.capability}</span></td><td><a className="row-link" href={item.url} target="_blank" rel="noreferrer" aria-label={`查看 ${item.name} 官方价格`}><ArrowUpRight size={16} /></a></td></tr>)}</tbody>
              </table>
            )}
            {tab === 'relays' && (
              <table className="data-table price-table">
                <thead><tr><th>服务 / 方案</th><th>模型价格</th><th>平台费用</th><th>调用协议</th><th>结算</th><th><span className="sr-only">来源</span></th></tr></thead>
                <tbody>{rows.map((item) => <tr key={item.id}><td><div className="entity-cell"><span className="provider-mark">{item.provider.slice(0, 1)}</span><div><strong>{item.name}</strong><span>{item.provider}</span></div></div></td><td><strong>{item.price}</strong></td><td>{item.fee}</td><td><span className="mono-badge">{item.protocol}</span></td><td>{item.settlement}</td><td>{item.url.startsWith('#') ? <a className="row-link" href={item.url}><ArrowUpRight size={16} /></a> : <a className="row-link" href={item.url} target="_blank" rel="noreferrer"><ArrowUpRight size={16} /></a>}</td></tr>)}</tbody>
              </table>
            )}
            {rows.length === 0 && <div className="empty-state">没有匹配条目，试试其他关键词。</div>}
          </div>
          {tab === 'models' && rows.length > 0 && (
            <div className="price-chart" aria-label="输出价格对比图">
              <div className="price-chart-head"><span>输出价对比 · USD / 1M tokens（对数刻度）</span></div>
              {[...rows].sort((a, b) => b.output - a.output).map((item) => (
                <div className="price-bar-row" key={item.id}><span className="price-bar-name">{item.name}</span><span className="price-bar-track"><i style={{ width: `${Math.max(4, (Math.log10(item.output + 1) / Math.log10(Math.max(...rows.map((r) => r.output)) + 1)) * 100)}%` }} /></span><span className="price-bar-value numeric">${item.output}</span></div>
              ))}
            </div>
          )}
          <div className="card-footer-note"><span><i className="status-dot" />公开价格快照 · 2026-12-24</span><span>{tab === 'models' ? '不含缓存、批量与阶梯折扣；CNY 按 1 USD = 7.2 CNY 换算' : tab === 'agents' ? '个人版月刊例价，不含税费与团队席位' : '仅展示已核验价格，其余站点不做估价'}</span></div>
        </div>
        <aside className="signals-card">
          <div className="signals-header"><div><span className="live-label"><i />TODAY</span><h3>今日信号</h3></div><span className="signal-date">11 / 22</span></div>
          <div className="signal-list">{signals.map((signal, index) => <div className="signal-item" key={signal.label}><span className="signal-index">0{index + 1}</span><div><strong className={signal.tone === 'green' ? 'green-text' : ''}>{signal.value}</strong><p>{signal.label}</p><small>{signal.source}</small></div></div>)}</div>
          <button type="button" className="signals-method" onClick={onMethodology}>这些数字怎么来？<ArrowUpRight size={15} /></button>
        </aside>
      </div>
    </section>
  );
}
