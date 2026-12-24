import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownLeft, Search } from 'lucide-react';
import { searchEntries } from '../data.js';
import Modal from './Modal.jsx';

export default function SearchDialog({ onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return searchEntries.slice(0, 8);
    return searchEntries.filter((item) => item.keywords.toLowerCase().includes(normalized)).slice(0, 10);
  }, [query]);

  return (
    <Modal title="搜索整个观测站" eyebrow="COMMAND / CTRL K" onClose={onClose}>
      <label className="search-dialog-input"><Search size={20} /><input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="模型、项目、技能、新闻或中转站…" aria-label="搜索关键词" /><kbd>ESC</kbd></label>
      <div className="search-result-caption">{query ? `找到 ${results.length} 条相关结果` : '常用条目 / 快速跳转'}</div>
      <div className="search-results">{results.map((item, index) => <a href={item.href} onClick={onClose} key={`${item.href}-${item.title}`}><span className="search-result-index">{String(index + 1).padStart(2, '0')}</span><span><strong>{item.title}</strong><small>{item.meta}</small></span><ArrowDownLeft size={16} /></a>)}{results.length === 0 && <div className="empty-state">未找到相关内容，试试“价格”“浏览器”或“OpenAI”。</div>}</div>
    </Modal>
  );
}
