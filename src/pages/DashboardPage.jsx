import { models, skills, gateways } from '../data.js';
import { useLiveData } from '../lib/LiveDataContext.jsx';
import LiveStatus from '../components/LiveStatus.jsx';
import Reveal from '../components/Reveal.jsx';
import DashboardHero from '../components/dashboard/DashboardHero.jsx';
import KpiGrid from '../components/dashboard/KpiGrid.jsx';
import PricePulse from '../components/dashboard/PricePulse.jsx';
import InsightPanel from '../components/dashboard/InsightPanel.jsx';
import ProjectMomentum from '../components/dashboard/ProjectMomentum.jsx';
import SkillDemand from '../components/dashboard/SkillDemand.jsx';
import NewsPulse from '../components/dashboard/NewsPulse.jsx';
import GatewayMatrix from '../components/dashboard/GatewayMatrix.jsx';
import '../dashboard.css';

export default function DashboardPage() {
  const { projects, news, meta } = useLiveData();
  return (
    <main className="dashboard-page">
      <Reveal />
      <DashboardHero />
      <div className="dashboard-live-bar container"><LiveStatus meta={meta} /><span>GitHub 总星数与官方新闻由后端自动采集，每 20 分钟刷新；价格 / 技能热度 / 中转为人工快照。</span></div>
      <div className="dashboard-grid container">
        <KpiGrid models={models} projects={projects} skills={skills} news={news} />
        <PricePulse models={models} />
        <InsightPanel models={models} gateways={gateways} />
        <ProjectMomentum projects={projects} />
        <SkillDemand skills={skills} />
        <NewsPulse news={news} />
        <GatewayMatrix gateways={gateways} />
      </div>
      <section className="dashboard-note container" data-reveal>
        <strong>数据状态：</strong>
        <p>GitHub 总星数与官方新闻由后端自动采集并实时同步；周涨星需积累每日快照后按差值计算（采样期间显示种子值），Skills 使用热度为演示指标，价格与中转目录为人工快照。所有动效仅使用 CSS transform / opacity 与 IntersectionObserver，避免滚动监听造成的性能负担。</p>
      </section>
    </main>
  );
}
