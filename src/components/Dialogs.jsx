import { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../PortfolioContext';
function CertificateArtwork({ item, src, onTouchStart, onTouchEnd }) {
  const [status, setStatus] = useState('loading');
  return <div className="viewer-art" aria-busy={status === 'loading'}>
    <p className="viewer-load-status" role="status" hidden={status === 'ready'}>{status === 'error' ? 'Preview couldn’t load. Open the original artwork below.' : 'Loading certificate artwork…'}</p>
    <img id="certificateImage" src={src} alt={item.title + ' — original certificate artwork awarded to Fady Fawzy'} width={item.width} height={item.height} hidden={status === 'error'} onLoad={() => setStatus('ready')} onError={() => setStatus('error')} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}/>
  </div>;
}
function Modal({ id, title, className, open, initialFocus, onClose, children, onKeyDown }) {
  const ref=useRef(null), latestClose=useRef(onClose), { trigger }=usePortfolio(); latestClose.current=onClose;
  useEffect(()=>{
    const node=ref.current;
    if(open&&!node.open){node.showModal();node.querySelector(initialFocus)?.focus({preventScroll:true});}
    else if(!open&&node.open)node.close();
  },[open,initialFocus]);
  function closed(){latestClose.current();if(trigger.current?.isConnected)trigger.current.focus({preventScroll:true});}
  function key(event){
    onKeyDown?.(event);if(event.key!=='Tab')return;
    const controls=[...ref.current.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled])')].filter(n=>n.getClientRects().length&&!n.closest('[hidden]'));
    const first=controls[0],last=controls.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
  }
  return <dialog ref={ref} id={id} aria-labelledby={title} className={className} onClose={closed} onKeyDown={key} onClick={event=>{if(event.target!==ref.current)return;const r=ref.current.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)ref.current.close();}}>{children}</dialog>;
}
export default function Dialogs() {
  const { C, academic, skills, projects, asset, modal, setModal, showModal, closeModal }=usePortfolio();
  const latest=useRef(modal); latest.current=modal;
  const [output,setOutput]=useState([]), [command,setCommand]=useState(''), touch=useRef(null), termBody=useRef(null);
  const certificate=modal?.type==='certificate', terminal=modal?.type==='terminal', hello=modal?.type==='hello';
  const index=certificate?modal.index:0,item=C.credentials[index];
  const closeType=type=>{if(latest.current?.type===type)closeModal();};
  function browse(delta){setModal(value=>value?.type==='certificate'?{...value,index:(value.index+delta+C.credentials.length)%C.credentials.length}:value);}
  useEffect(()=>{if(terminal){setOutput(['Fady’s workbench / developer notes\nType help for commands.']);setCommand('');}},[terminal]);
  useEffect(()=>{if(termBody.current)termBody.current.scrollTop=termBody.current.scrollHeight;},[output]);
  useEffect(()=>{
    let sequence='';
    const keyboard=event=>{
      if(document.querySelector('dialog[open]')||document.querySelector('[data-neural-exploring="true"]')||event.target.closest('input,textarea,select,[contenteditable]'))return;
      if(event.ctrlKey&&event.key==='\\'){event.preventDefault();showModal('terminal');return;}
      if(event.ctrlKey||event.metaKey||event.altKey||event.key.length!==1)return;
      sequence=(sequence+event.key.toLowerCase()).slice(-14);
      if(sequence.endsWith('fady')||sequence.endsWith('terminal')){sequence='';showModal('terminal');}
      if(sequence.endsWith('helloworld')){sequence='';showModal('hello');}
    };
    document.addEventListener('keydown',keyboard);return()=>document.removeEventListener('keydown',keyboard);
  },[showModal]);
  function run(event){
    event.preventDefault();const raw=command.trim(),key=raw.toLowerCase();setCommand('');if(!raw)return;
    if(key==='clear'){setOutput([]);return;}if(key==='exit'){closeModal();return;}if(key==='helloworld'){setModal({type:'hello',index:0});return;}
    let result;
    switch(key){
      case 'help':result='whoami   biography & separate academic records\nskills   current technical inventory\nprojects current project list\nclear    clear the output\nhire     contact details\nexit     close the terminal\nhelloworld a familiar first step';break;
      case 'whoami':result=C.profile.name+'\n'+C.profile.focus+'\n'+C.profile.degree+' @ Cairo University · Expected '+C.profile.graduation+'\nComputer Engineering Department: '+academic.department.rank+' · GPA '+academic.department.gpa+'\nPreparatory Engineering Year: '+academic.preparatory.rank+' · GPA '+academic.preparatory.gpa;break;
      case 'skills':result=Object.entries(skills).map(([name,items])=>name+': '+items.join(', ')).join('\n');break;
      case 'projects':result=projects.length+' projects\n'+projects.map(p=>p.title+' ('+p.year+')').join('\n');break;
      case 'hire':result='Email: '+C.profile.email+'\nLinkedIn: '+C.profile.linkedin;break;
      default:result='Command not found: '+raw+'\nType help for available commands.';
    }setOutput(lines=>[...lines,'fady:~$ '+raw,result]);
  }
  return <><Modal id="credentialDialog" title="certificateTitle" className="credential-dialog" open={certificate} initialFocus="#certificateClose" onClose={()=>closeType('certificate')} onKeyDown={event=>{if(event.key==='ArrowLeft'){event.preventDefault();browse(-1);}if(event.key==='ArrowRight'){event.preventDefault();browse(1);}}}>
    <div className="viewer-header"><span className="utility" id="certificatePosition">LEARNING EVIDENCE / {index+1} OF {C.credentials.length}</span><button id="certificateClose" className="viewer-close" type="button" aria-label="Close certificate viewer" onClick={closeModal}><span aria-hidden="true">×</span><span>Close</span></button></div><CertificateArtwork key={item.id+String(certificate)} item={item} src={certificate?asset(item.image):undefined} onTouchStart={event=>{const t=event.touches[0];touch.current={x:t.clientX,y:t.clientY};}} onTouchEnd={event=>{const t=event.changedTouches[0],start=touch.current;if(start&&t){const x=t.clientX-start.x,y=t.clientY-start.y;if(Math.abs(x)>65&&Math.abs(x)>Math.abs(y))browse(x<0?1:-1);}touch.current=null;}}/><div className="viewer-details"><p id="certificateIssuer" className="eyebrow">{item.issuer}</p><h2 id="certificateTitle">{item.title}</h2><p id="certificateIssuerNote">{item.issuerNote}</p><p id="certificateDate" className="utility">{item.date}</p><p id="certificateSubject">{item.subject}</p><div className="viewer-actions"><a id="certificateVerify" className="button button-primary" href={item.verify||undefined} hidden={!item.verify} target="_blank" rel="noopener noreferrer">Verify with issuer ↗</a><p id="certificateNoVerify" className="verification-note" hidden={!!item.verify}>No online verification link for this one. The original certificate is below.</p><a id="certificateOriginal" className="text-link" href={asset(item.original)} target="_blank" rel="noopener noreferrer">Open original artwork ↗</a></div></div><div className="viewer-navigation"><button id="certificatePrev" type="button" onClick={()=>browse(-1)}>← Previous</button><span className="utility">Use ← / → to browse</span><button id="certificateNext" type="button" onClick={()=>browse(1)}>Next →</button></div>
  </Modal><Modal id="devTerminal" title="terminalTitle" className="dev-terminal" open={terminal} initialFocus="#termInput" onClose={()=>closeType('terminal')}><div className="terminal-header"><h2 id="terminalTitle">fady@workbench:~</h2><button id="termCloseBtn" className="icon-button" type="button" aria-label="Close developer terminal" onClick={closeModal}>✕</button></div><div className="terminal-body" id="termBody" ref={termBody}><div id="termOutput" className="terminal-output" aria-live="polite" aria-relevant="additions">{output.map((line,i)=><div key={i}>{line}</div>)}</div><form id="terminalForm" className="terminal-input-line" onSubmit={run}><label htmlFor="termInput">fady:~$</label><input id="termInput" type="text" autoComplete="off" spellCheck={false} maxLength="600" aria-label="Terminal command" value={command} onChange={event=>setCommand(event.target.value)}/><button className="terminal-run" type="submit" aria-label="Run terminal command">↵</button></form></div></Modal><Modal id="helloWorldDialog" title="helloTitle" className="hello-dialog" open={hello} initialFocus="#helloClose" onClose={()=>closeType('hello')}><button id="helloClose" className="icon-button" type="button" aria-label="Close Hello World" onClick={closeModal}>✕</button><p className="eyebrow">A familiar first step</p><h2 id="helloTitle">Hello, World<span>.</span></h2><p className="handwritten">Every build starts somewhere.</p><pre>{'printf("Hello, World!\\n");\nprint("Hello, World!")\nstd::cout << "Hello, World!";\nconsole.log("Hello, World!");'}</pre><p>Type <kbd>terminal</kbd> on the page to take a look under the hood.</p></Modal></>;
}
