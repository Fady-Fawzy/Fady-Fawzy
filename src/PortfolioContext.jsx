import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { readPortfolio } from './services/portfolio';
const Context = createContext(null);
export const usePortfolio = () => useContext(Context);
export function PortfolioProvider({ content: C, base, children }) {
  const [data, setData] = useState(() => ({ projects: C.mergeProjects(), academic: C.mergeAcademic(), skills: C.mergeSkills() }));
  const latest = useRef(data), request = useRef(null), mounted = useRef(false);
  const [enhanced, setEnhanced] = useState(false), [filter, setFilter] = useState('all');
  const [stage, setStage] = useState(1), [trailId, setTrailId] = useState('python');
  const [modal, setModal] = useState(null), trigger = useRef(null);
  const asset = useCallback(path => base + path.replace(/^\//,''), [base]);
  const refresh = useCallback(() => {
    if (request.current) return request.current;
    request.current = readPortfolio(C, latest.current).then(next => {
      if (mounted.current) { latest.current = next; setData(next); }
    }).finally(() => { request.current = null; });
    return request.current;
  }, [C]);
  useEffect(() => {
    mounted.current = true; setEnhanced(true); document.getElementById('root').dataset.ready = 'true';
    const api = Object.freeze({ refresh }); window.PortfolioApp = api;
    refresh();
    return () => { mounted.current = false; if (window.PortfolioApp === api) delete window.PortfolioApp; };
  }, [refresh]);
  useEffect(() => {
    const read = () => { const id = new URL(location.href).searchParams.get('tool'); setTrailId(C.getEvidenceTrail(id) ? id : 'python'); };
    read(); window.addEventListener('popstate', read); return () => window.removeEventListener('popstate', read);
  }, [C]);
  const selectTrail = useCallback(id => {
    if (!C.getEvidenceTrail(id)) return;
    setTrailId(id); const url = new URL(location.href); url.searchParams.set('tool',id); history.replaceState(null,'',url);
  }, [C]);
  const trail = useMemo(() => C.getEvidenceTrail(trailId, data.projects), [C, trailId, data.projects]);
  const match = target => trail.items.some(item => item.target === target) ? trailId : undefined;
  const revealProject = useCallback((id, nextStage) => {
    const found = latest.current.projects.some(project => project.id === id);
    if (found) { setFilter('all'); if (nextStage !== undefined) setStage(nextStage); }
    return found ? '#project-' + id : '#projects';
  }, []);
  const showModal = useCallback((type, index = 0, element) => {
    if (document.querySelector('dialog[open]')) return;
    trigger.current = element || document.activeElement; setModal({ type, index });
  }, []);
  const closeModal = useCallback(() => setModal(null), []);
  const navigate = event => {
    const anchor = event.target.closest('a[href^="#"]'); if (!anchor) return;
    const target = document.getElementById(anchor.getAttribute('href').slice(1));
    if (target?.matches('[data-project]') && target.hidden) {
      setFilter('all'); requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    }
  };
  return <Context.Provider value={{ C, ...data, enhanced, filter, setFilter, stage, setStage, trail, selectTrail, match, asset, modal, setModal, showModal, closeModal, trigger, revealProject }}>
    <div id="portfolioApp" data-ready={enhanced} onClick={navigate}>{children}</div>
  </Context.Provider>;
}
