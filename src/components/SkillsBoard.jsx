import { useMemo, useState } from 'react';
import { ArrowDownUp, ArrowUpRight, Database, FileText, Github, Globe2, MessageSquare, Play, Search } from 'lucide-react';
import { useLiveData } from '../lib/LiveDataContext.jsx';
import SectionHeader from './SectionHeader.jsx';

const iconMap = { search: Search, browser: Globe2, github: Github, file: FileText, database: Database, play: Play, message: MessageSquare };

export default function SkillsBoard() {
  const { skills } = useLiveData();
  const categories = ['全部', ...new Set(skills.map((skill) => skill.category))];
  const [category, setCategory] = useState('全部');
  const [sort, setSort] = useState('stars');

  const visible = useMemo(() => skills.filter((skill) => category === '全部' || skill.category === category).sort((a, b) => sort === 'stars' ? (b.stars ?? b.uses) - (a.stars ?? a.uses) : (b.growth ?? -1) - (a.growth ?? -1)), [category, sort]);

  return (
    <section className="section dual-item" id="skills">
      <SectionHeader index="03" eyebrow="AGENT SKILLS" title="Skills 排行榜" description="为智能体挑选真正好用的能力插件。" />
      <div className="data-card board-card skills-card">
        <div className="card-toolbar skills-toolbar">
          <label className="select-wrap"><span className="sr-only">按技能分类筛选</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <button type="button" className="sort-button" onClick={() => setSort((value) => value === 'stars' ? 'growth' : 'stars')}><ArrowDownUp size={13} />按{sort === 'stars' ? 'GitHub 星标' : '周增长率'}排序</button>
        </div>
        <div className="data-disclosure"><span>LIVE / GITHUB</span><p>星标数来自 GitHub API 实时采集；周增长为快照差值，采样满一周后显示</p></div>
        <div className="skill-list">
          {visible.map((skill, index) => {
            const Icon = iconMap[skill.icon] || Globe2;
            return <a className="skill-row" href={skill.url} target="_blank" rel="noreferrer" key={skill.name}><span className="rank-number">{String(index + 1).padStart(2, '0')}</span><span className="skill-icon"><Icon size={19} /></span><span className="skill-main"><span><strong>{skill.name}</strong><small>{skill.category}</small></span><p>{skill.description}</p></span><span className="skill-metric"><strong>{sort === 'stars' ? `${(((skill.stars ?? skill.uses)) / 1000).toFixed(1)}k` : skill.growth == null ? '采样中' : `+${skill.growth}%`}</strong><small>{sort === 'stars' ? 'GitHub 星标' : '周增长'}</small></span><ArrowUpRight className="skill-arrow" size={15} /></a>;
          })}
        </div>
        {visible.length === 0 && <div className="empty-state">该分类暂无技能。</div>}
        <div className="card-footer-note"><span>覆盖 MCP 服务与 Agent 工具</span><span>口径：对应 GitHub 仓库星标数</span></div>
      </div>
    </section>
  );
}
