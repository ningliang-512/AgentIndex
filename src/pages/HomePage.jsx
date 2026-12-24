import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Database, Layers3 } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Reveal from '../components/Reveal.jsx';
import PriceMonitor from '../components/PriceMonitor.jsx';
import GithubBoard from '../components/GithubBoard.jsx';
import SkillsBoard from '../components/SkillsBoard.jsx';
import NewsSection from '../components/NewsSection.jsx';
import GatewayDirectory from '../components/GatewayDirectory.jsx';

const signalRows = [
  { label: 'PRICE', value: '价格监控', width: '84%' },
  { label: 'CODE', value: '开源项目', width: '68%' },
  { label: 'SKILLS', value: '技能工具', width: '76%' },
  { label: 'NEWS', value: '行业信号', width: '57%' },
  { label: 'API', value: '中转目录', width: '64%' },
];

export default function HomePage({ onMethodology, onSubmit }) {
  return (
    <main>
      <Reveal />
      <section className="hero container" id="overview" data-reveal>
        <div className="hero-copy">
          <div className="hero-eyebrow"><span><i />AGENT ECOSYSTEM, INDEXED</span><small>ISSUE 001 / 2026</small></div>
          <h1>智能体生态，<br /><span>一屏掌握。</span></h1>
          <p>追踪模型价格、开源项目、技能工具与行业信号。<br className="desktop-break" />把分散的信息，变成清晰的下一步。</p>
          <div className="hero-actions"><a className="button button-dark" href="#pricing">开始探索<ArrowDown size={16} /></a><button className="text-button" type="button" onClick={onMethodology}>先看数据口径<ArrowUpRight size={15} /></button></div>
          <div className="hero-trust"><span><i className="status-dot" />公开来源可追溯</span><span>价格快照：2026.12.24</span></div>
        </div>
        <aside className="hero-observer" aria-label="AgentIndex 五个观察维度">
          <div className="observer-header"><span>OBSERVATORY / 001</span><Layers3 size={18} /></div>
          <div className="observer-big"><strong>05</strong><span>个核心维度<br />持续观察</span></div>
          <div className="observer-chart">{signalRows.map((row) => <div className="observer-row" key={row.label}><span>{row.label}</span><i><b style={{ width: row.width }} /></i><small>{row.value}</small></div>)}</div>
          <div className="observer-footer"><span className="observer-pulse" /><p>不是另一个资讯流。<br /><strong>是你的智能体选型工作台。</strong></p></div>
        </aside>
      </section>
      <div className="overview-strip" data-reveal><div className="container"><div><strong>13</strong><span>产品价格条目<small>官方刊例价快照</small></span></div><div><strong>06</strong><span>开源项目观察<small>GitHub 数据可刷新</small></span></div><div><strong>08</strong><span>Skills 精选<small>按场景快速筛选</small></span></div><div><strong>06</strong><span>API 服务目录<small>类型与协议分类</small></span></div></div></div>
      <PriceMonitor onMethodology={onMethodology} />
      <div className="dual-sections container"><GithubBoard /><SkillsBoard /></div>
      <NewsSection />
      <GatewayDirectory onSubmit={onSubmit} />
      <section className="closing-section container" data-reveal><div><span className="section-kicker"><span>+</span>BUILD A BETTER AGENT</span><h2>信息足够透明，<br />选择才会简单。</h2></div><div><p>从模型成本到工具生态，让每一次智能体选型都有据可依。</p><button className="button button-lime" type="button" onClick={onSubmit}>提交值得收录的项目<ArrowRight size={16} /></button></div></section>
      <footer className="site-footer"><div className="container footer-main"><div className="footer-brand"><Logo /><p>智能体生态的信息基础设施。<br />独立整理，来源透明，持续观察。</p></div><div className="footer-links"><div><strong>观察维度</strong><a href="#pricing">价格监控</a><a href="#github">开源榜单</a><a href="#skills">Skills 排行</a></div><div><strong>生态信息</strong><a href="#news">新闻热点</a><a href="#gateways">中转站目录</a><button type="button" onClick={onSubmit}>提交收录</button></div><div><strong>关于数据</strong><button type="button" onClick={onMethodology}>数据口径</button><a href="#/dashboard">进入仪表盘</a><a href="#overview">返回顶部</a><a href="/rss.xml" target="_blank" rel="noreferrer">RSS 订阅</a></div></div></div><div className="container footer-bottom"><span>© 2026 AgentIndex. BUILT FOR THE AGENT ERA.</span><span><Database size={13} />公开数据快照 · 演示指标已标注</span><a href="#overview" aria-label="回到顶部"><ArrowUp size={15} /></a></div></footer>
    </main>
  );
}
