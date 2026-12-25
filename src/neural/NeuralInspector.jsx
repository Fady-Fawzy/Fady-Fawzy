import { useEffect, useRef } from 'react';
import { usePortfolio } from '../PortfolioContext';

const kindNames = { project: 'Built / project', credential: 'Learned / credential', experience: 'Practised / fieldwork', about: 'The person', skills: 'The toolkit', contact: 'Next connection' };
export default function NeuralInspector({ station, onClose, onDocument }) {
  const { C, asset, showModal, skills, stage, setStage } = usePortfolio();
  const heading = useRef(null), item = station.record;
  useEffect(() => { heading.current?.focus({preventScroll:true}); }, [station.id]);
  const title = item?.title || item?.role || (station.kind === 'about' ? 'Curiosity is the constant.' : station.kind === 'skills' ? 'Tools, connected to the work.' : 'Let’s build something useful.');
  return <aside id="neuralInspector" className="neural-inspector" aria-labelledby="neuralDetailTitle">
    <div className="neural-inspector-top"><p>{kindNames[station.kind]}</p><button type="button" onClick={onClose} aria-label="Close station details">×</button></div>
    <div className="neural-inspector-scroll">
      <h2 id="neuralDetailTitle" tabIndex={-1} ref={heading}>{title}</h2>
      {station.kind === 'project' && <>
        <p className="neural-detail-meta">{item.year} / {item.tags.join(' · ')}</p><p>{item.description}</p>
        {item.id === 'churn' && <div className="neural-handoff"><p className="neural-small-label">TRAINING → INFERENCE</p><div role="group" aria-label="Explore the ML pipeline">{C.stages.map((s,i)=><button type="button" key={s.label} aria-pressed={stage===i} onClick={()=>setStage(i)}>{String(i+1).padStart(2,'0')} {s.label}</button>)}</div><div className="neural-stage-detail" aria-live="polite"><h3>{C.stages[stage].title}</h3><p>{C.stages[stage].description}</p><code>{C.stages[stage].code}</code></div></div>}
        <ul>{item.details.map(detail=><li key={detail}>{detail}</li>)}</ul>
        <div className="neural-detail-links">{item.repoLink && <a href={item.repoLink} target="_blank" rel="noopener noreferrer">View source ↗</a>}{item.mediaLink && <a href={item.mediaLink} target="_blank" rel="noopener noreferrer">Project media ↗</a>}{!item.repoLink&&!item.mediaLink&&<p>{item.sourceNote||'No public repository'}</p>}</div>
      </>}
      {station.kind === 'credential' && <>
        <button className="neural-artwork" type="button" aria-label={'Open certificate: '+item.title} onClick={event=>showModal('certificate',C.credentials.findIndex(c=>c.id===item.id),event.currentTarget)}><img src={asset(item.thumbnail)} width={item.width} height={item.height} alt={item.title+' awarded to Fady Fawzy'}/><span>Open certificate ↗</span></button>
        <p className="neural-detail-meta">{item.issuer}</p><p>{item.date}</p><p>{item.subject}</p><p>{item.issuerNote}</p>
        <div className="neural-detail-links"><a href={asset(item.original)} target="_blank" rel="noopener noreferrer">Original artwork ↗</a>{item.verify?<a href={item.verify} target="_blank" rel="noopener noreferrer">Verify with issuer ↗</a>:<p>No online verification link for this one.</p>}</div>
      </>}
      {station.kind === 'experience' && <><p className="neural-detail-meta">{item.company}</p><p>{item.period}<br/>{item.location}</p><ul>{item.details.map(detail=><li key={detail}>{detail}</li>)}</ul>{item.credentialId && <button className="neural-detail-action" type="button" onClick={event=>showModal('certificate',C.credentials.findIndex(c=>c.id===item.credentialId),event.currentTarget)}>See the supporting certificate ↗</button>}</>}
      {station.kind === 'about' && <><img className="neural-portrait" src={asset('avatar.jpg')} alt="Fady Fawzy" width="160" height="180"/><p>I’m {C.profile.name}, a Computer Engineering student at Cairo University, working toward becoming a Machine Learning Engineer.</p><p>I enjoy following an idea all the way through: understanding the data, comparing models, and building a useful system around the result.</p><p className="neural-detail-meta">{C.profile.location} / Class of {C.profile.graduation}</p><a className="neural-detail-action" href={asset('Fady_Fawzy_CV_2026.pdf')} download>Download CV ↓</a></>}
      {station.kind === 'skills' && <>{[['data','AI & data'],['languages','Programming'],['embedded','Backend & embedded'],['tools','Tools & workflow']].map(([key,name])=><div className="neural-skill-row" key={key}><h3>{name}</h3><p>{skills[key].join(' · ')}</p></div>)}<p>Working with people: {skills.soft.join(' · ')}.</p></>}
      {station.kind === 'contact' && <><p>Have an idea, a learning opportunity, or a project in mind? I’d like to hear about it.</p><div className="neural-detail-links"><a href={'mailto:'+C.profile.email}>{C.profile.email} ↗</a><a href={C.profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href={C.profile.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a></div></>}
    </div><button className="neural-document-link" type="button" onClick={()=>onDocument(station.target)}>Continue in the portfolio ↗</button>
  </aside>;
}
