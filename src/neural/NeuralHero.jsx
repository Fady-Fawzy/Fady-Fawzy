import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePortfolio } from '../PortfolioContext';
import { buildNetwork, evidencePathView, isSoftwareRenderer } from './model.mjs';
import { useNeuralControls } from './useNeuralControls';
import NeuralInspector from './NeuralInspector';
import NeuralPaths from './NeuralPaths';
const loadSceneCode = () => import('./NeuralScene');
const Scene = lazy(loadSceneCode);
const stationKinds = { project:'Project', credential:'Credential', experience:'Fieldwork', about:'About', skills:'Skills', contact:'Contact' };
class SceneBoundary extends Component {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}
function StaticField({ network }) {
  const point = n => [510+n.position[0]*10+n.position[2]*4.2,330+n.position[2]*7-n.position[1]*18-n.position[0]*2.8];
  const byId = new Map(network.stations.map(n=>[n.id,n]));
  return <svg className="neural-static-field" viewBox="0 0 1050 700" aria-hidden="true"><defs><radialGradient id="neuralHalo"><stop stopColor="#a5ead2" stopOpacity=".26"/><stop offset="1" stopColor="#67c7b1" stopOpacity="0"/></radialGradient></defs>{network.edges.map(edge=>{const a=point(byId.get(edge.from)),b=point(byId.get(edge.to));return <path key={edge.from+edge.to} d={`M${a}Q${(a[0]+b[0])/2} ${(a[1]+b[1])/2-25} ${b}`} fill="none" stroke="#80cbb6" strokeOpacity=".22"/>;})}{network.stations.map(n=>{const [x,y]=point(n);return <g key={n.id}><circle cx={x} cy={y} r={n.radius*48} fill="url(#neuralHalo)"/><circle cx={x} cy={y} r={n.radius*11} fill="#153b38" stroke={n.color}/><circle cx={x} cy={y} r="3" fill={n.color}/></g>;})}</svg>;
}
export default function NeuralHero() {
  const { C, projects, asset, enhanced, modal, revealProject, selectTrail } = usePortfolio();
  const network = useMemo(()=>buildNetwork(C,projects),[C,projects]);
  const root=useRef(null), entry=useRef(null), labels=useRef(new Map()), pointer=useRef(null), directoryButton=useRef(null), helpButton=useRef(null), lastTrigger=useRef(null);
  const [exploring,setExploring]=useState(false), [selected,setSelected]=useState(null), [directory,setDirectory]=useState(false), [help,setHelp]=useState(false);
  const [renderer,setRenderer]=useState('loading'), [supported,setSupported]=useState(false), [loadScene,setLoadScene]=useState(false), [software,setSoftware]=useState(false), [visible,setVisible]=useState(true), [pageVisible,setPageVisible]=useState(true);
  const [motion,setMotion]=useState(true), [reduced,setReduced]=useState(false), [near,setNear]=useState('project-churn');
  const [quality,setQuality]=useState('auto');
  const [pathId,setPathId]=useState(null), [previewId,setPreviewId]=useState(null);
  const activePath=network.paths.find(path=>path.id===pathId);
  const pathNotes=useMemo(()=>new Map(activePath?.items.map(item=>[item.stationId,item.note]) || []),[activePath]);
  useEffect(()=>{try{const saved=localStorage.getItem('neural-graphics-quality');if(['auto','cinematic','balanced'].includes(saved))setQuality(saved);}catch{/* Storage may be unavailable in private browsing. */}},[]);
  const changeQuality=event=>{const value=event.target.value;setQuality(value);try{localStorage.setItem('neural-graphics-quality',value);}catch{/* The current session still honors the selection. */}};
  const station=network.stations.find(n=>n.id===selected), nearest=network.stations.find(n=>n.id===near)||network.stations.find(n=>n.kind==='project')||network.stations[0];
  const closeDetails=useCallback(()=>{setSelected(null); requestAnimationFrame(()=>{const node=lastTrigger.current;if(node?.isConnected&&getComputedStyle(node).display!=='none'&&getComputedStyle(node).visibility!=='hidden')node.focus({preventScroll:true});else root.current?.focus({preventScroll:true});});},[]);
  const exit=useCallback(()=>{setSelected(null);setDirectory(false);setHelp(false);setPathId(null);setPreviewId(null);setExploring(false);requestAnimationFrame(()=>entry.current?.focus({preventScroll:true}));},[]);
  const closeHelp=useCallback(()=>{setHelp(false);requestAnimationFrame(()=>helpButton.current?.focus({preventScroll:true}));},[]);
  const inspectRef=useRef(null), touches=useRef(new Map()), dragged=useRef(false);
  const [hot,setHot]=useState(null), hotStation=network.stations.find(n=>n.id===hot);
  const {controller,travelTo}=useNeuralControls({exploring,network,root,blocked:!!station||directory||help||!!modal,onInspect:id=>inspectRef.current(id),onEscape:()=>{if(selected)closeDetails();else if(directory){setDirectory(false);directoryButton.current?.focus();}else if(help)closeHelp();else exit();}});
  const selectStation=(id,trigger)=>{lastTrigger.current=trigger||document.activeElement; if(!exploring)setExploring(true);setSelected(id);setDirectory(false);setHelp(false);travelTo(id);};
  const selectPath=(id,trigger)=>{
    setPathId(id);setPreviewId(null);setSelected(null);setDirectory(false);setHelp(false);lastTrigger.current=trigger;
    if(id){selectTrail(id);const view=evidencePathView(network,id);if(view){controller.clear();controller.travel=[];controller.position=[...view.center];controller.distance=25;controller.invalidate();}}
    else {controller.clear();controller.travel=[];controller.invalidate();}
  };
  inspectRef.current=selectStation;
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)'), preference=()=>{setReduced(media.matches);setMotion(!media.matches);}; preference();media.addEventListener('change',preference);
    const canvas=document.createElement('canvas');
    try {const context=canvas.getContext('webgl2');if(context){setSoftware(isSoftwareRenderer(context));setSupported(true);context.getExtension('WEBGL_lose_context')?.loseContext();}else setRenderer('fallback');}catch{setRenderer('fallback');}
    const observer=new IntersectionObserver(entries=>setVisible(entries[0].isIntersecting),{rootMargin:'120px'}); observer.observe(root.current);
    const visibility=()=>setPageVisible(!document.hidden); document.addEventListener('visibilitychange',visibility);
    return()=>{media.removeEventListener('change',preference);observer.disconnect();document.removeEventListener('visibilitychange',visibility);};
  },[]);
  // The 3D code is about 250 kB compressed, so the page settles first. Without a GPU every
  // frame costs CPU time; there, and on data-saver connections, the drawn map stays until
  // the visitor enters. Choosing a graphics quality counts as asking for 3D.
  const waitForVisitor=software&&quality==='auto';
  useEffect(()=>{
    if(loadScene||!supported)return;
    let cancelled=false;
    const start=()=>{if(!cancelled)setLoadScene(true);};
    if(exploring){start();return;}
    if(waitForVisitor||navigator.connection?.saveData)return;
    // Fetch during the logo opening, but build the scene after it so neither one stutters.
    if(document.documentElement.dataset.intro){loadSceneCode().catch(()=>{});addEventListener('introend',start,{once:true});return()=>{cancelled=true;removeEventListener('introend',start);};}
    if(!window.requestIdleCallback){const timer=setTimeout(start,600);return()=>clearTimeout(timer);}
    const idle=requestIdleCallback(start,{timeout:2000});return()=>cancelIdleCallback(idle);
  },[exploring,loadScene,supported,waitForVisitor]);
  useEffect(()=>{
    if(!exploring)return;
    const previous=document.body.style.overflow;document.body.style.overflow='hidden';
    const others=[...document.querySelectorAll('main > section:not(#hero),.navbar,.closing-signature,.footer,.skip-link')].map(node=>[node,node.inert]);others.forEach(([node])=>{node.inert=true;});
    root.current?.focus({preventScroll:true});
    return()=>{document.body.style.overflow=previous;others.forEach(([node,value])=>{node.inert=value;});};
  },[exploring]);
  useEffect(()=>{if(selected&&!station)setSelected(null);},[selected,station]);
  useEffect(()=>{
    if(exploring||!loadScene||reduced)return;
    const scroll=()=>{controller.depart=Math.min(1,Math.max(0,scrollY/Math.max(1,root.current.offsetHeight)));};
    scroll();addEventListener('scroll',scroll,{passive:true});return()=>removeEventListener('scroll',scroll);
  },[exploring,loadScene,reduced,controller]);
  const documentView=target=>{
    if(target.startsWith('#project-'))revealProject(network.stations.find(n=>n.target===target)?.recordId||target.slice(9));
    exit();requestAnimationFrame(()=>requestAnimationFrame(()=>{const node=document.getElementById(target.slice(1));node?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});node?.focus({preventScroll:true});}));
  };
  const onFailure=useCallback(()=>{setRenderer('fallback');setSupported(false);},[]);
  const onReady=useCallback(()=>setRenderer('webgl'),[]);
  const onNear=useCallback(id=>setNear(id),[]);
  // In the opening, the network leans towards the mouse; a drag or swipe turns it.
  const follow=event=>{
    if(exploring||event.pointerType!=='mouse')return;
    const box=root.current.getBoundingClientRect();
    Object.assign(controller.pointer,{x:(event.clientX-box.left)/box.width*2-1,y:(event.clientY-box.top)/box.height*2-1,clientX:event.clientX,clientY:event.clientY,active:!event.target.closest('.neural-opening,a')});
  };
  const leave=()=>{Object.assign(controller.pointer,{x:0,y:0,active:false});};
  const pinch=()=>{const [a,b]=[...touches.current.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
  const dragStart=event=>{
    if(event.target.closest('button,a'))return;
    dragged.current=false;touches.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(touches.current.size>1){pointer.current=null;controller.dragging=false;return;}
    pointer.current={x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,id:event.pointerId,captured:false,time:event.timeStamp};
  };
  const dragMove=event=>{
    if(touches.current.size===2&&touches.current.has(event.pointerId)){
      const before=pinch();touches.current.set(event.pointerId,{x:event.clientX,y:event.clientY});dragged.current=true;
      if(exploring)controller.zoom((before-pinch())*.07);return;
    }
    const p=pointer.current;if(!p||p.id!==event.pointerId)return;
    if(!p.captured&&Math.hypot(event.clientX-p.startX,event.clientY-p.startY)>(exploring?3:6)){event.currentTarget.setPointerCapture(event.pointerId);p.captured=true;dragged.current=true;controller.dragging=!exploring;}
    if(p.captured){if(exploring)controller.orbit(event.clientX-p.x,event.clientY-p.y);else controller.turn(event.clientX-p.x,(event.timeStamp-p.time)/1000);}
    p.x=event.clientX;p.y=event.clientY;p.time=event.timeStamp;
  };
  const dragEnd=event=>{touches.current.delete(event.pointerId);if(pointer.current?.id===event.pointerId){pointer.current=null;controller.dragging=false;controller.invalidate();}};
  const pickStation=useRef(null);pickStation.current=id=>{if(!dragged.current)selectStation(id);};
  const onPick=useCallback(id=>pickStation.current(id),[]);
  const onHot=useCallback(id=>setHot(id),[]);
  const moveButton=(key,label,glyph)=><button type="button" aria-label={label} data-move={key} onPointerDown={event=>{event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);controller.press(key,true);}} onPointerUp={()=>controller.press(key,false)} onPointerCancel={()=>controller.press(key,false)} onLostPointerCapture={()=>controller.press(key,false)} onKeyDown={event=>{if(event.key===' '||event.key==='Enter'){event.preventDefault();controller.press(key,true);}}} onKeyUp={()=>controller.press(key,false)}>{glyph}</button>;
  return <section id="hero" className={'neural-hero'+(exploring?' neural-exploring':'')} aria-labelledby="heroHeading">
    <div id="neuralWorld" ref={root} className="neural-world" tabIndex={exploring?0:-1} data-renderer={renderer} data-path={activePath?.id || 'free'} data-exploring={exploring} data-neural-exploring={exploring} data-hot={hot||undefined} onPointerMove={follow} onPointerLeave={leave} aria-label={exploring?'Neural network exploration. Move with WASD or arrows; E inspects the nearest station; Escape returns.':undefined}>
      <div className="neural-canvas-wrap" onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd} onWheel={event=>{if(exploring)controller.zoom(Math.sign(event.deltaY)*1.8);}}>
        <StaticField network={network}/>
        {supported&&loadScene&&<SceneBoundary onFailure={onFailure}><Suspense fallback={null}><Scene network={network} controller={controller} exploring={exploring} selected={selected} pathId={activePath?.id} previewId={previewId} quality={quality} motion={motion&&!reduced&&(exploring||!waitForVisitor)} rendering={(visible||exploring)&&pageVisible} labels={labels} root={root} onReady={onReady} onFailure={onFailure} onNear={onNear} onHot={onHot} onSelect={onPick}/></Suspense></SceneBoundary>}
        <div className="neural-world-labels">{network.stations.map((n,index)=><button
          type="button" key={n.id}
          ref={node=>{if(node)labels.current.set(n.id,node);else labels.current.delete(n.id);}}
          className={'neural-station-label'+(n.id===selected?' is-selected':'')+(n.id===near?' is-nearest':'')+(n.id===previewId?' is-preview':'')+(pathNotes.has(n.id)?' is-on-path':'')}
          data-station={n.id} data-kind={n.kind} aria-label={'Explore '+stationKinds[n.kind]+': '+n.label}
          aria-describedby={'neural-summary-'+n.id}
          aria-pressed={n.id===selected} title={n.label} style={{'--station-color':n.color}}
          onPointerEnter={event=>{if(event.pointerType!=='touch')setPreviewId(n.id);}}
          onPointerLeave={event=>{if(document.activeElement!==event.currentTarget)setPreviewId(current=>current===n.id?null:current);}}
          onFocus={()=>setPreviewId(n.id)} onBlur={()=>setPreviewId(current=>current===n.id?null:current)}
          onClick={event=>selectStation(n.id,event.currentTarget)} tabIndex={exploring?0:-1}
          hidden={renderer!=='webgl'||(!exploring&&!['project-churn','credential-python','contact'].includes(n.id))}>
          <span className="neural-label-meta" aria-hidden="true"><span className="neural-label-kind">{stationKinds[n.kind]}</span><span className="neural-label-index">{String(index+1).padStart(2,'0')}</span></span>
          <strong className="neural-label-title">{n.label}</strong>
          <span className="neural-label-summary" id={'neural-summary-'+n.id}>{pathNotes.get(n.id)||n.summary}</span>
          <svg className="neural-label-arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 15 15 5M5 5h10v10" stroke="currentColor" strokeWidth="1.4"/></svg>
          <span className="neural-label-pin" aria-hidden="true"/>
        </button>)}{!exploring&&hotStation&&<span className="neural-hot-marker" aria-hidden="true" style={{'--station-color':hotStation.color}} ref={node=>{if(node)labels.current.set('hot-marker',node);else labels.current.delete('hot-marker');}}>{hotStation.label}</span>}{exploring&&<span className="neural-you-marker" aria-hidden="true" ref={node=>{if(node)labels.current.set('signal-marker',node);else labels.current.delete('signal-marker');}}>YOU<span>↓</span></span>}</div>
      </div>
      <div className="neural-vignette" aria-hidden="true"/><div className="neural-grain" aria-hidden="true"/>
      <div className="neural-opening" hidden={exploring}><p className="neural-eyebrow"><span/> A mind in motion / Giza, Egypt</p><h1 id="heroHeading">Fady<br/>Fawzy<span>.</span></h1><p className="neural-role">{C.profile.focus}</p><p className="neural-intro">A little curiosity.<br/>A lot of connections.<br/><span>{C.profile.degree} at Cairo University, class of {C.profile.graduation}. {C.profile.availability}</span></p><div className="neural-entry-actions"><button id="enterNetwork" ref={entry} type="button" className="neural-enter" hidden={!enhanced} onClick={()=>setExploring(true)}><span>Enter my network</span><i aria-hidden="true">↗</i></button><a className="neural-portfolio" href="#projects" onClick={event=>{event.preventDefault();documentView('#projects');}}>View portfolio ↓</a></div><a className="neural-cv" href={asset('Fady_Fawzy_CV_2026.pdf')} download>Download CV <span aria-hidden="true">↗</span></a></div>
      <div className="neural-entry-caption" hidden={exploring}><div><span className="neural-small-label">{renderer==='webgl'?'Drag to turn it. Pick a cell to open it.':'The connections behind the work'}</span><p>Learn. Build. Make it useful.</p></div><span className="neural-field-caption">Interactive map of my work<br/>{projects.length} projects / {C.credentials.length} credentials</span></div>
      <div className="neural-entry-legend sketch-outputs" hidden={exploring}><span className="neural-field-index">FIELD / 001</span>{[['churn','Machine learning'],['nurse','Embedded systems'],['flowchart','Software']].map(([id,label])=><a key={id} href={projects.some(p=>p.id===id)?'#project-'+id:'#projects'}>{label} ↗</a>)}</div>
      {renderer==='fallback'&&<p className="neural-fallback-note" role="status">3D isn’t available here. You can explore the station directory or view the full portfolio.</p>}
      {exploring&&renderer==='loading'&&<p className="neural-fallback-note" role="status">Loading the 3D field. Every station is already in the directory.</p>}
      {exploring&&<>
        <div className="neural-world-top"><button type="button" className="neural-exit" onClick={exit}>← Exit network</button><div className="neural-world-title"><span>FADY FAWZY</span><strong>The neural field</strong></div><div className="neural-world-tools"><button type="button" aria-pressed={motion&&!reduced} aria-label={motion&&!reduced?'Pause ambient motion':'Enable ambient motion'} onClick={()=>setMotion(value=>!value)} disabled={reduced||renderer==='fallback'}>{motion&&!reduced?'Ⅱ':'▷'}</button><button ref={helpButton} type="button" aria-label="Show exploration controls" aria-expanded={help} onClick={()=>{setHelp(value=>!value);setDirectory(false);}}>?</button><button ref={directoryButton} type="button" className="neural-directory-trigger" aria-label="Open station directory" aria-expanded={directory} aria-controls="neuralDirectory" onClick={()=>{setDirectory(value=>!value);setHelp(false);}}>Stations <span aria-hidden="true">☷</span></button></div></div>
        <div className="neural-layer-strip" aria-label="Network layers">{network.layers.map((layer,index)=><button type="button" key={layer.id} onClick={()=>selectStation(layer.stations[0]?.id)}><span>0{index+1}</span>{layer.label}</button>)}</div>
        <NeuralPaths network={network} path={activePath} hidden={!!station||directory||help} onPath={selectPath} onStation={selectStation}/>
        {directory&&<aside id="neuralDirectory" className="neural-directory" aria-label="Station directory"><div className="neural-inspector-top"><p>Choose a connection</p><button type="button" aria-label="Close station directory" onClick={()=>{setDirectory(false);directoryButton.current?.focus();}}>×</button></div><div className="neural-directory-scroll">{network.layers.map(layer=><div key={layer.id}><h2>{layer.label}</h2>{layer.stations.map(n=><button type="button" key={n.id} data-station={n.id} onClick={event=>selectStation(n.id,event.currentTarget)}><span>{n.label}</span><span aria-hidden="true">↗</span></button>)}</div>)}</div></aside>}
        {station&&<NeuralInspector station={station} onClose={closeDetails} onDocument={documentView}/>}
        {help&&<aside className="neural-help"><h2>Follow your curiosity.</h2><p><kbd>W A S D</kbd> or arrow keys to move.<br/>Drag to orbit. Scroll to zoom.<br/><kbd>E</kbd> to inspect the closest station.<br/><kbd>Esc</kbd> to close details or leave.</p><p>On touch screens, use the movement pad and tap a named station. Every station is also in the directory.</p><div className="neural-graphics"><label htmlFor="neuralGraphics">Graphics quality</label><select id="neuralGraphics" value={quality} onChange={changeQuality} disabled={renderer==='fallback'}><option value="auto">Automatic</option><option value="cinematic">Cinematic</option><option value="balanced">Balanced</option></select><p>Automatic adjusts to your device. Choose Balanced for a lighter experience, or Cinematic for full lighting and effects.</p></div><button type="button" onClick={closeHelp}>Got it ↗</button></aside>}
        <div className="neural-navigation-hint" hidden={!!station||directory||help||!!activePath}><span className="neural-small-label">{renderer==='fallback'?'FEATURED CONNECTION':'NEAREST CONNECTION'}</span><button id="inspectNearest" type="button" onClick={event=>nearest&&selectStation(nearest.id,event.currentTarget)}><strong>{nearest?.label||'Explore the field'}</strong><span>Inspect <kbd>E</kbd> ↗</span></button></div>
        <div className="neural-world-bottom"><div className="neural-movement" hidden={renderer==='fallback'} role="group" aria-label="Move through the network">{moveButton('w','Move forward','↑')}{moveButton('a','Move left','←')}{moveButton('s','Move backward','↓')}{moveButton('d','Move right','→')}</div><p className="neural-control-hint">{renderer==='fallback'?'Choose a station from the directory.':<>WASD / arrows to move<br/>Drag to orbit · E to inspect</>}</p><div className="neural-camera" hidden={renderer==='fallback'} role="group" aria-label="Camera controls"><button type="button" aria-label="Rotate view left" onClick={()=>controller.orbit(90,0)}>↶</button><button type="button" aria-label="Rotate view right" onClick={()=>controller.orbit(-90,0)}>↷</button><button type="button" aria-label="Zoom in" onClick={()=>controller.zoom(-4)}>+</button><button type="button" aria-label="Zoom out" onClick={()=>controller.zoom(4)}>−</button></div></div>
        <div className="neural-position-indicator" aria-hidden="true"><span/> SIGNAL / YOU</div>
      </>}
    </div>
  </section>;
}
