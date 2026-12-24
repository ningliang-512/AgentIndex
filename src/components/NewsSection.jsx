import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import SectionHeader from './SectionHeader.jsx';
import LiveStatus from './LiveStatus.jsx';
import { useLiveData } from '../lib/LiveDataContext.jsx';

function formatDate(date) {
  return date.replaceAll('-', '.');
}

export default function NewsSection() {
  const { news, meta, lang } = useLiveData();
  const [category, setCategory] = useState('全部');
  const [source, setSource] = useState('全部来源');
  const [query, setQuery] = useState('');
  const sources = useMemo(() => ['全部来源', ...new Set(news.map((item) => item.source))], [news]);
  const categories = useMemo(() => ['全部', ...new Set(news.map((item) => item.category))], [news]);
  const visible = useMemo(() => news.filter((item) => (category === '全部' || item.category === category) && (source === '全部来源' || item.source === source) && `${item.titleZh || ''} ${item.title} ${item.summaryZh || ''}`.toLowerCase().includes(query.toLowerCase())), [news, category, source, query]);
  const lead = visible[0];
  const rest = visible.slice(1);

  return (
    <section className="section container" id="news">
      <SectionHeader index="04" eyebrow="SIGNALS, NOT NOISE" title="重要动态，不追所有噪音。" description="优先追踪官方发布，读懂主流 AI 与 Agent 生态的下一步。" aside={<LiveStatus meta={meta} compact />} />
      <div className="news-tools"><label className="inline-search"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索新闻标题" aria-label="搜索新闻" /></label>
      <div className="news-filter tabs" role="tablist" aria-label="新闻来源">{sources.map((item) => <button key={item} type="button" role="tab" aria-selected={source === item} className={source === item ? 'active' : ''} onClick={() => setSource(item)}>{item}</button>)}</div></div>
      <div className="news-filter tabs" role="tablist" aria-label="新闻分类">{categories.map((item) => <button key={item} type="button" role="tab" aria-selected={category === item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
      {lead && <div className="news-layout">
        <a className="news-lead" href={lead.url} target="_blank" rel="noreferrer">
          <div className="news-lead-top"><span className="lime-tag">{lead.category}</span><span className="news-date">{formatDate(lead.date)}</span></div>
          <div className="news-lead-body"><span className="news-source">{lead.source} / OFFICIAL</span><h3>{lang === 'en' ? lead.title : (lead.titleZh || lead.title)}</h3><p>{lang === 'en' ? lead.summary : (lead.summaryZh || lead.summary)}</p></div>
          <div className="news-lead-footer"><span>阅读官方原文</span><span className="round-arrow"><ArrowUpRight size={20} /></span></div>
          <span className="news-watermark" aria-hidden="true">AI</span>
        </a>
        <div className="news-list">
          {rest.map((item, index) => <a className="news-row" href={item.url} target="_blank" rel="noreferrer" key={item.id}><span className="news-row-index">{String(index + 2).padStart(2, '0')}</span><div className="news-row-body"><div className="news-meta"><span>{item.source}</span><span>{item.category}</span><time>{formatDate(item.date)}</time></div><h3>{lang === 'en' ? item.title : (item.titleZh || item.title)}</h3><p>{lang === 'en' ? item.summary : (item.summaryZh || item.summary)}</p></div><ArrowUpRight className="news-arrow" size={18} /></a>)}
          {rest.length === 0 && <div className="empty-state">当前分类仅有这一条官方动态。</div>}
        </div>
      </div>}
      <div className="news-bottom"><span>已收录 {visible.length} 条 / 实时新闻中文为自动翻译，以官方原文为准</span><a href="https://openai.com/news/" target="_blank" rel="noreferrer">查看 OpenAI Newsroom<ArrowRight size={14} /></a></div>
    </section>
  );
}
