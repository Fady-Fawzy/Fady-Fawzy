import { usePortfolio } from '../PortfolioContext';
import { ExternalLink, SectionHeading } from './Shared';
const categories={ai:'AI & data',embedded:'Embedded / hardware',software:'Software',design:'Design / research'};
function Links({ project }) {
  return <div className="project-links">{project.repoLink?<ExternalLink href={project.repoLink}>View source ↗</ExternalLink>:null}{project.mediaLink?<ExternalLink href={project.mediaLink}>View project media ↗</ExternalLink>:null}{!project.repoLink&&!project.mediaLink?<span className="source-unavailable">{project.sourceNote||'No public repository'}</span>:null}</div>;
}
function Pipeline() {
  const { C, stage, setStage, enhanced } = usePortfolio(), item=C.stages[stage];
  function keyboard(event) {
    const index=Number(event.target.closest('[data-stage]')?.dataset.stage);
    if(!Number.isInteger(index)||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?C.stages.length-1:(index+(event.key==='ArrowRight'?1:-1)+C.stages.length)%C.stages.length;
    setStage(next);event.currentTarget.querySelectorAll('button')[next].focus();
  }
  return <div className="pipeline-sheet" data-stage-index={stage}><div className="sheet-meta"><span>TRAINING → INFERENCE</span><span className="pipeline-position">{stage+1} / {C.stages.length}</span></div><p className="pipeline-instruction">Trace the data. Inspect the handoff.</p><div className="pipeline-nodes" role="group" aria-label="Explore the churn pipeline" onKeyDown={keyboard}>
    {C.stages.map((s,i)=><button key={s.label} className="pipeline-node" type="button" data-stage={i} data-traced={i<=stage} aria-pressed={i===stage} aria-controls="pipelineDetail" disabled={!enhanced} onClick={()=>setStage(i)}><span className="node-port" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><span className="node-label">{s.label}</span></button>)}
  </div><div id="pipelineDetail" className="pipeline-detail" aria-live="polite"><div key={stage} className="pipeline-page"><h4>{item.title}</h4><code>{item.code}</code><dl className="pipeline-handoff">{[['Input','input'],['Decision','decision'],['Output','output']].map(([label,key])=><div key={key}><dt>{label}</dt><dd>{item[key]}</dd></div>)}</dl><p className="pipeline-context">{item.description}</p></div></div><p className="diagram-caption">Architecture sketch · based on the project’s source</p></div>;
}
function Notes({ project }) { return <details className="project-notes"><summary>Technical notes</summary><ul>{project.details.map(item=><li key={item}>{item}</li>)}</ul></details>; }
function RobotSketch() {
  return <figure className="robot-schematic"><figcaption className="utility">SYSTEM SKETCH / STM32</figcaption><div className="sensor-row"><span>Heart rate / SpO₂</span><span>IV / pressure</span></div><div className="bus-line"><span>I2C · SPI · ADC</span></div><div className="mcu-block"><span className="utility">REGISTER LEVEL</span><strong>STM32</strong><small>ARM Thumb-2 Assembly</small></div><div className="bus-line"><span>UART · PWM · interrupts</span></div><div className="sensor-row"><span>TFT / Bluetooth</span><span>RFID / navigation</span></div><p className="handwritten">No HAL. No shortcuts.</p></figure>;
}
const flows={flowchart:['start','condition?','C++'],waste:['photo','ResNet18','glass'],inventory:['question','tool call','SQLite']};
const kickers={churn:'Machine learning / training to inference',nurse:'Embedded / from the registers up',waste:'Computer vision / PyTorch',inventory:'AI assistant / tool calling',flowchart:'Software / C++',restaurant:'Software / C++'};
function SoftwareSketch({ id }) {
  const flow=flows[id];
  return <div className="software-art" aria-hidden="true">{flow?<><span className="flow-node">{flow[0]}</span><span>→</span><span className="flow-node flow-decision">{flow[1]}</span><span>→</span><span className="flow-node">{flow[2]}</span></>:<div className="queue-art">{['dine-in','takeaway','delivery'].map(name=><div className="queue-lane" key={name}><span className="queue-label">{name}</span>{[0,1,2,3].map(i=><span key={i} className="queue-slot"/>)}</div>)}</div>}</div>;
}
function Project({ project:p }) {
  const { filter, match } = usePortfolio();
  const feature=p.id==='churn'||p.id==='nurse',software=p.id==='restaurant'||p.id in flows;
  const id='project-'+p.id.replace(/[^a-zA-Z0-9_-]/g,'-');
  const kicker=<div className="project-kicker"><span>{kickers[p.id]||categories[p.category]}</span><span>{p.year}</span></div>;
  const body=<><h3>{p.title}</h3><p>{p.description}</p>{p.id==='churn'?<><div className="churn-metrics"><div><strong>~77<span>%</span></strong><small>validation accuracy</small></div><div><strong>~0.80</strong><small>ROC-AUC</small></div></div><p className="metric-note">Reported validation results · threshold tuned</p></>:null}{p.id==='nurse'?<ul className="project-detail-list">{p.details.map(text=><li key={text}>{text}</li>)}</ul>:null}<p className="project-tools">{p.tags.join(' / ')}</p><Links project={p}/></>;
  return <article id={id} data-project={p.id} data-category={p.category} data-evidence-match={match('#'+id)} tabIndex={-1} hidden={filter!=='all'&&p.category!==filter} className={feature?'project-feature '+p.id+'-project':software?'software-project':'project-entry'}>
    {p.id==='churn'?<>{kicker}<div className="churn-spread"><div className="project-story">{body}</div><Pipeline/></div><Notes project={p}/></>:p.id==='nurse'?<>{kicker}<div className="nurse-spread"><RobotSketch/><div className="project-story">{body}</div></div></>:software?<>{kicker}<SoftwareSketch id={p.id}/>{body}<Notes project={p}/></>:<><div className="entry-symbol" aria-hidden="true">{{wasla:'▤',mockmate:'❝',medbyte:'≈',alu:'⊞',lampshade:'☼',sdg:'↗'}[p.id]||'{ }'}</div><div className="entry-content">{kicker}{body}</div></>}
  </article>;
}
export default function Projects() {
  const { projects, filter, setFilter, enhanced } = usePortfolio(), count=projects.filter(p=>filter==='all'||p.category===filter).length;
  return <section id="projects" className="projects-section" aria-labelledby="projectsHeading"><div className="container"><SectionHeading eyebrow="Selected work / machine learning & engineering" id="projectsHeading" aside={<>Models, machines, and the logic between them.<br/>A selection of things I’ve made.</>}>Built to understand.<br/><span className="heading-soft">Built to work.</span></SectionHeading><div className="project-toolbar"><div className="project-filters" role="group" aria-label="Filter projects" hidden={!enhanced}>{[['all','All work'],['ai','AI & data'],['embedded','Embedded'],['software','Software'],['design','Design & research']].map(([id,label])=><button key={id} type="button" className={'filter-btn'+(filter===id?' active':'')} data-filter={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}</div><p id="projectCount" className="utility" role="status">{filter==='all'?projects.length+' projects':count+' of '+projects.length+' projects'}</p></div><div id="projectList" className="project-list">{projects.map(project=><Project key={project.id} project={project}/>)}</div><p id="projectEmpty" className="empty-state" hidden={count!==0}>No projects in this category yet. Try All work.</p></div></section>;
}
