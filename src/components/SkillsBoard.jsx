import { useMemo, useState } from 'react';
import { ArrowDownUp, ArrowUpRight, Database, FileText, Github, Globe2, MessageSquare, Play, Search } from 'lucide-react';
import { skills } from '../data.js';
import SectionHeader from './SectionHeader.jsx';

const iconMap = { search: Search, browser: Globe2, github: Github, file: FileText, database: Database, play: Play, message: MessageSquare };
const categories = ['全部', ...new Set(skills.map((skill) => skill.category))];

export default function SkillsBoard() {
  const [category, setCategory] = useState('全部');
  const [sort, setSort] = useState('uses');

  const visible = useMemo(() => skills.filter((skill) => category === '全部' || skill.category === category).sort((a, b) => sort === 'uses' ? b.uses - a.uses : b.growth - a.growth), [category, sort]);

  return (
    <section className="section dual-item" id="skills">
      <SectionHeader index="03" eyebrow="AGENT SKILLS" title="Skills 排行榜" description="为智能体挑选真正好用的能力插件。" />
      <div className="data-card board-card skills-card">
        <div className="card-toolbar skills-toolbar">
          <label className="select-wrap"><span className="sr-only">按技能分类筛选</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <button type="button" className="sort-button" onClick={() => setSort((value) => value === 'uses' ? 'growth' : 'uses')}><ArrowDownUp size={13} />按{sort === 'uses' ? '使用热度' : '周增长率'}排序</button>
        </div>
        <div className="data-disclosure is-demo"><span>EDITORIAL / 演示热度</span><p>项目来源公开；使用热度与周增长率为界面演示指标</p></div>
        <div className="skill-list">
          {visible.map((skill, index) => {
            const Icon = iconMap[skill.icon] || Globe2;
            return <a className="skill-row" href={skill.url} target="_blank" rel="noreferrer" key={skill.name}><span className="rank-number">{String(index + 1).padStart(2, '0')}</span><span className="skill-icon"><Icon size={19} /></span><span className="skill-main"><span><strong>{skill.name}</strong><small>{skill.category}</small></span><p>{skill.description}</p></span><span className="skill-metric"><strong>{sort === 'uses' ? `${(skill.uses / 1000).toFixed(1)}k` : `+${skill.growth}%`}</strong><small>{sort === 'uses' ? '使用热度' : '周增长'}</small></span><ArrowUpRight className="skill-arrow" size={15} /></a>;
          })}
        </div>
        {visible.length === 0 && <div className="empty-state">该分类暂无技能。</div>}
        <div className="card-footer-note"><span>覆盖 MCP 服务与 Agent 工具</span><span>生产口径：下载量、调用量与社区信号加权</span></div>
      </div>
    </section>
  );
}
