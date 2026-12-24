import { Database, RefreshCw } from 'lucide-react';

export default function ModuleMeta({ source, frequency, tone = 'light' }) {
  return (
    <div className={`module-meta module-meta-${tone}`} aria-label="数据来源与更新频率">
      <span className="module-meta-item"><Database size={11} aria-hidden="true" /><em>来源</em>{source}</span>
      <span className="module-meta-item"><RefreshCw size={11} aria-hidden="true" /><em>更新</em>{frequency}</span>
    </div>
  );
}
