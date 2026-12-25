import { usePortfolio } from '../PortfolioContext';
export function ExternalLink({ href, children, ...props }) { return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>; }
export function SectionHeading({ eyebrow, id, children, aside }) {
  return <div className="section-heading"><div><p className="eyebrow">{eyebrow}</p><h2 id={id}>{children}</h2></div>{aside ? <p className="section-aside">{aside}</p> : null}</div>;
}
export function TrailControls({ id }) {
  const { C, trail, selectTrail, enhanced } = usePortfolio();
  function keyboard(event) {
    const index = C.evidenceTrails.findIndex(t => t.id === event.target.dataset.trail);
    if (index < 0 || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? C.evidenceTrails.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + C.evidenceTrails.length) % C.evidenceTrails.length;
    selectTrail(C.evidenceTrails[next].id); event.currentTarget.querySelectorAll('button')[next].focus();
  }
  return <div id={id} className="evidence-controls" role="group" aria-label="Choose a tool to trace" hidden={!enhanced} onKeyDown={keyboard}>
    {C.evidenceTrails.map(item => <button key={item.id} type="button" className="trail-button" data-trail={item.id} aria-pressed={trail.id === item.id} aria-controls={id === 'evidenceControls' ? 'evidenceTrail' : 'skillsTrailDetail'} onClick={() => selectTrail(item.id)}>{item.label}</button>)}
  </div>;
}
export function EvidenceTrail({ id }) {
  const { trail } = usePortfolio();
  return <div id={id} className="evidence-trail"><p className="trail-summary">{trail.label}: {trail.summary}</p><ol className="trail-links">
    {trail.items.map(item => <li key={item.target}><a className="trail-evidence-link" href={item.target}><span className="trail-kind">{{credential:'Learning',experience:'Fieldwork',project:'Build'}[item.kind]}</span>{item.title}</a><p className="trail-detail">{item.detail}</p></li>)}
  </ol>{!trail.items.length ? <p className="trail-empty">No visible evidence for this tool. Choose another tool.</p> : null}</div>;
}
export function EvidenceDesk() {
  const { trail } = usePortfolio();
  return <section className="evidence-desk container" aria-labelledby="traceHeading"><div className="evidence-margin"><p className="eyebrow">Behind the toolkit</p><p className="handwritten">Don’t just take<br/>my word for it.</p></div><div className="tool-tracer"><h2 id="traceHeading">Trace a tool.</h2><TrailControls id="evidenceControls"/><EvidenceTrail id="evidenceTrail"/><p id="evidenceStatus" className="trace-status utility" role="status" aria-live="polite">{trail.items.length} evidence items connected to {trail.label}.</p></div></section>;
}
