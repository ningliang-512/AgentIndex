import { Radio } from 'lucide-react';

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

export default function LiveStatus({ meta, compact = false }) {
  if (!meta) return null;
  const status = meta.status || {};
  const ghLive = status.github === 'live';
  const newsLive = (status.newsLiveCount || 0) > 0;
  const anyLive = ghLive || newsLive;
  const time = formatTime(meta.updatedAt);
  const parts = [];
  if (status.githubLiveCount != null) parts.push(`GitHub ${status.githubLiveCount}/${status.githubTotal || 0}`);
  if (status.newsLiveCount != null) parts.push(`新闻 ${status.newsLiveCount}`);
  const title = parts.length ? `实时来源：${parts.join(' · ')}` : '数据快照';

  return (
    <span className={`live-status${compact ? ' compact' : ''}${anyLive ? ' is-live' : ' is-snapshot'}`} title={title}>
      <Radio size={compact ? 11 : 12} className={anyLive ? 'live-dot' : ''} />
      <span>{anyLive ? '实时更新' : '快照兜底'}</span>
      {time && <em>· {time}</em>}
    </span>
  );
}
