import { ArrowUpRight, Github, Star } from 'lucide-react';
import ModuleMeta from './ModuleMeta.jsx';
import { moduleMeta } from '../../lib/dashboardMeta.js';

function sparkline(seed) {
  const points = [];
  let value = 42 + (seed % 17);
  for (let index = 0; index < 7; index += 1) {
    value += (seed + index * 13) % 19 - 6;
    points.push([index * 24, 52 - Math.max(4, Math.min(46, value))]);
  }
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

export default function ProjectMomentum({ projects }) {
  const sorted = [...projects].sort((a, b) => b.weeklyStars - a.weeklyStars);
  return (
    <section className="dashboard-module span-7" data-reveal>
      <div className="module-header"><span className="module-index">04</span><div><h2>开源动能</h2><p>周涨星最多项目与 7 日动能曲线。</p></div><span className="module-tag demo">DEMO 周样例</span></div>
      <ModuleMeta source={moduleMeta['04'].source} frequency={moduleMeta['04'].frequency} />
      <div className="momentum-list">
        {sorted.map((project, index) => (
          <a className="momentum-row" href={`https://github.com/${project.repo}`} target="_blank" rel="noreferrer" key={project.repo} data-reveal data-reveal-delay={index * 60}>
            <span className="momentum-rank">{String(index + 1).padStart(2, '0')}</span>
            <span className="momentum-icon"><Github size={17} /></span>
            <span className="momentum-main"><strong>{project.name}</strong><small>{project.description}</small></span>
            <svg className="momentum-spark" viewBox="0 0 144 52" aria-hidden="true"><polyline points={sparkline(project.weeklyStars)} fill="none" stroke="#719d28" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="momentum-value"><strong>+{project.weeklyStars.toLocaleString()}</strong><small><Star size={10} fill="currentColor" />{(project.stars / 1000).toFixed(1)}k</small></span>
            <ArrowUpRight size={15} />
          </a>
        ))}
      </div>
    </section>
  );
}
