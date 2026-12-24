import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Search, Sun, X } from 'lucide-react';
import Logo from './Logo.jsx';
import { navigate } from '../lib/router.js';
import { useLiveData } from '../lib/LiveDataContext.jsx';

const navItems = [
  { href: '#/dashboard', label: '仪表盘' },
  { href: '#/brief', label: '每日简报' },
  { href: '#overview', label: '总览' },
  { href: '#pricing', label: '价格监控' },
  { href: '#github', label: '开源榜单' },
  { href: '#skills', label: 'Skills' },
  { href: '#news', label: '新闻热点' },
  { href: '#gateways', label: '中转站' },
];

export default function Header({ currentPath, onSearch, onSubmit }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { lang, setLang } = useLiveData();
  const [active, setActive] = useState('overview');
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(() => typeof localStorage !== 'undefined' && localStorage.getItem('agentindex-theme') === 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('agentindex-theme', dark ? 'dark' : 'light'); } catch {}
  }, [dark]);

  useEffect(() => {
    if (currentPath !== '/') {
      setActive('dashboard');
      return undefined;
    }
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
      const position = window.scrollY + 180;
      let current = 'overview';
      navItems.forEach(({ href }) => {
        if (href.startsWith('#/')) return;
        const section = document.querySelector(href);
        if (section && section.offsetTop <= position) current = href.slice(1);
      });
      setActive(current);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPath]);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${currentPath !== '/' ? 'on-dashboard' : ''}`}>
      <div className="header-inner container">
        <button type="button" className="brand-button" onClick={() => navigate('/')} aria-label="AgentIndex 首页">
          <Logo />
        </button>
        <nav className="desktop-nav" aria-label="主导航">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className={active === item.href.replace('#', '').replace('/', '') ? 'active' : ''}>{item.label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-button lang-btn" type="button" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')} aria-label="切换新闻语言" title="新闻中/英文">{lang === 'zh' ? 'EN' : '中'}</button>
          <button className="icon-button" type="button" onClick={() => setDark((v) => !v)} aria-label="切换深色模式" title="深色 / 浅色">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          <button className="icon-button search-trigger" type="button" onClick={onSearch} aria-label="全站搜索（Ctrl K）" title="搜索 · Ctrl K"><Search size={19} /></button>
          <button className="button button-dark submit-trigger" type="button" onClick={onSubmit}>提交收录<ArrowUpRight size={15} /></button>
          <button className="icon-button mobile-trigger" type="button" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-label={menuOpen ? '关闭菜单' : '打开菜单'}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </div>
      {menuOpen && (
        <nav className="mobile-nav container" aria-label="移动端导航">
          {navItems.map((item) => <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}<span>↗</span></a>)}
          <button type="button" onClick={() => { setMenuOpen(false); onSubmit(); }}>提交收录<ArrowUpRight size={16} /></button>
        </nav>
      )}
    </header>
  );
}
