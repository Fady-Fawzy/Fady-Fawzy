import { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../PortfolioContext';
const sections = [['projects','Projects'],['about','About'],['education','Education'],['experience','Experience'],['skills','Skills'],['credentials','Credentials'],['contact','Contact ↗']];
export default function Navigation() {
  const { enhanced } = usePortfolio();
  const [open, setOpen] = useState(false), [dark, setDark] = useState(false), [current, setCurrent] = useState('');
  const menu = useRef(null), header = useRef(null);
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark');
    const dismiss = event => { if (!header.current?.contains(event.target)) setOpen(false); };
    const key = event => { if (event.key === 'Escape') setOpen(value => { if (value) menu.current?.focus(); return false; }); };
    const media = matchMedia('(min-width:901px)'), wide = event => { if (event.matches) setOpen(false); };
    document.addEventListener('click',dismiss); document.addEventListener('keydown',key); media.addEventListener('change',wide);
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) setCurrent(entry.target.id); }), { rootMargin:'-15% 0px -65% 0px' });
    document.querySelectorAll('main > section[id]').forEach(section => observer.observe(section));
    return () => { document.removeEventListener('click',dismiss); document.removeEventListener('keydown',key); media.removeEventListener('change',wide); observer.disconnect(); };
  }, []);
  function toggleTheme() {
    const next = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.classList.add('theme-switching');
    document.documentElement.dataset.theme = next ? 'dark' : 'light'; setDark(next);
    document.querySelector('meta[name="theme-color"]').content = next ? '#1c2825' : '#edf0eb';
    try { localStorage.setItem('theme',next ? 'dark' : 'light'); } catch { /* Theme still changes when storage is blocked. */ }
    requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('theme-switching')));
  }
  return <header className="navbar" id="navbar" ref={header}><div className="container nav-inner">
    <a className="nav-logo" href="#hero" aria-label="Fady Fawzy home"><span className="monogram" aria-hidden="true">ff<span>.</span></span><span className="brand-note">Fady’s<br/>workbench</span></a>
    <nav id="navLinks" className={'nav-links' + (open ? ' open' : '') + (!enhanced ? ' static-nav' : '')} aria-label="Main navigation">
      {sections.map(([id,label]) => <a key={id} href={'#'+id} aria-current={current===id?'location':undefined} onClick={() => setOpen(false)}>{label}</a>)}
    </nav><div className="nav-tools" hidden={!enhanced}><button id="themeToggle" className="theme-toggle" type="button" aria-label={'Switch to '+(dark?'light':'dark')+' theme'} aria-pressed={dark} onClick={toggleTheme}><span aria-hidden="true">◐</span></button><button id="navToggle" ref={menu} className="nav-toggle" type="button" aria-expanded={open} aria-controls="navLinks" onClick={() => setOpen(!open)}>Menu <span aria-hidden="true">{open?'−':'+'}</span></button></div>
  </div></header>;
}
