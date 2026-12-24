import { Activity, ArrowRight, Radio, Sparkles } from 'lucide-react';

const ribbon = ['PRICE', 'GITHUB', 'SKILLS', 'NEWS', 'API', 'AGENT', 'INDEX'];

export default function DashboardHero() {
  return (
    <section className="dashboard-hero container" data-reveal>
      <div className="dashboard-hero-copy">
        <span className="section-kicker"><span>D</span>DASHBOARD / REAL-TIME WORKSPACE</span>
        <h1>一张屏幕，读完智能体生态的关键变化。</h1>
        <p>把价格、开源热度、技能需求、新闻和中转站状态压缩成可操作的仪表盘，减少信息切换成本。</p>
        <div className="dashboard-hero-actions"><a className="button button-dark" href="#overview">回到观测首页<ArrowRight size={16} /></a><a className="text-button" href="#/dashboard#signal">查看今日信号<ArrowRight size={15} /></a></div>
      </div>
      <aside className="dashboard-hero-panel">
        <div className="hero-panel-top"><span><Sparkles size={15} />OBSERVATORY LIVE</span><strong>11 / 22</strong></div>
        <div className="hero-panel-number"><strong>12</strong><span>项核心指数<br />进入今日观察</span></div>
        <div className="hero-panel-ticker" aria-hidden="true"><div>{ribbon.concat(ribbon).map((item, index) => <span key={`${item}-${index}`}>{item}<i /></span>)}</div></div>
        <div className="hero-panel-foot"><span className="live-label"><i />刷新可用：GitHub 总星数</span><Activity size={15} /></div>
      </aside>
    </section>
  );
}
