import { useMemo, useState } from 'react';
import { ArrowUpRight, Github, RefreshCw, Star, TrendingUp } from 'lucide-react';
import SectionHeader from './SectionHeader.jsx';
import LiveStatus from './LiveStatus.jsx';
import { useLiveData } from '../lib/LiveDataContext.jsx';

const boardTabs = [
  { id: 'fastest', label: '周涨星最快', demo: true },
  { id: 'most', label: '周涨星最多', demo: true },
  { id: 'total', label: '总星数最高', demo: false },
];

function formatStars(value) {
  return value >= 1000 ? `${(value / 1000).toFixed(value >= 100000 ? 0 : 1)}k` : value.toLocaleString('zh-CN');
}

export default function GithubBoard() {
  const { projects, meta, refresh } = useLiveData();
  const [tab, setTab] = useState('fastest');
  const [loading, setLoading] = useState(false);
  const [refreshNote, setRefreshNote] = useState('');

  const sorted = useMemo(() => [...projects].sort((a, b) => tab === 'fastest' ? b.weeklyGrowth - a.weeklyGrowth : tab === 'most' ? b.weeklyStars - a.weeklyStars : b.stars - a.stars), [projects, tab]);
  const maxStars = Math.max(...sorted.map((item) => item.stars));

  const refreshStars = async () => {
    setLoading(true);
    setRefreshNote('正在采集…');
    try {
      const result = await refresh();
      const now = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      setRefreshNote(result?.ok ? `已刷新 · ${now}` : `刷新失败（${result?.error || '未知错误'}），当前显示上次数据`);
    } finally { setLoading(false); }
  };

  const sampling = projects.some((p) => p.weeklySampling);
  const timeText = meta?.updatedAt ? new Date(meta.updatedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : '';
  const message = tab === 'total'
    ? `总星数由后端自动采集${timeText ? ` · 更新于 ${timeText}` : ''}`
    : sampling
      ? `周涨星采样中，暂用历史种子值${timeText ? ` · ${timeText}` : ''}`
      : `周涨星由每日 Star 快照差值计算${timeText ? ` · ${timeText}` : ''}`;

  return (
    <section className="section dual-item" id="github">
      <SectionHeader index="02" eyebrow="OPEN SOURCE" title="GitHub 开源榜" description="看见真正获得开发者关注的 Agent 项目。" aside={<span className="board-aside"><LiveStatus meta={meta} compact />{refreshNote && <span className="refresh-note" role="status">{refreshNote}</span>}<button className="icon-button refresh-button" type="button" onClick={refreshStars} disabled={loading} aria-label="刷新 GitHub 数据" title="立即采集"><RefreshCw size={16} className={loading ? 'spinning' : ''} /></button></span>} />
      <div className="data-card board-card">
        <div className="card-toolbar board-toolbar"><div className="tabs compact-tabs" role="tablist" aria-label="GitHub 榜单类型">{boardTabs.map((item) => <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}>{item.label}</button>)}</div></div>
        <div className={`data-disclosure ${tab !== 'total' ? 'is-demo' : ''}`}><span>{tab !== 'total' ? (sampling ? 'SAMPLING / 采样中' : 'LIVE / 快照差值') : 'LIVE / GitHub API'}</span><p>{message}</p></div>
        <div className="project-list">
          {sorted.map((project, index) => (
            <a className="project-row" href={`https://github.com/${project.repo}`} target="_blank" rel="noreferrer" key={project.repo}>
              <span className="rank-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="project-icon"><Github size={19} /></span>
              <span className="project-main"><span className="project-title"><strong>{project.name}</strong><small>{project.language}</small></span><span className="project-description">{project.description}</span><span className="star-track" aria-hidden="true"><i style={{ width: `${Math.max(12, project.stars / maxStars * 100)}%` }} /></span></span>
              <span className="project-metric">{tab === 'fastest' ? <><strong className="green-text">+{project.weeklyGrowth}%</strong><small>周增长率{sampling ? ' · 采样' : ''}</small></> : tab === 'most' ? <><strong className="green-text">+{project.weeklyStars.toLocaleString()}</strong><small>周新增星{sampling ? ' · 采样' : ''}</small></> : <><strong><Star size={13} fill="currentColor" />{formatStars(project.stars)}</strong><small>GitHub Stars</small></>}</span>
              <ArrowUpRight className="project-arrow" size={15} />
            </a>
          ))}
        </div>
        <div className="card-footer-note"><span><TrendingUp size={13} />周榜按增速或增量降序</span><span>生产口径：每日 00:00 UTC 快照差值</span></div>
      </div>
    </section>
  );
}
