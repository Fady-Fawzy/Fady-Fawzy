import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { moveSignal, nearestStation, evidencePathView, isSoftwareRenderer } from './model.mjs';
import { resolveQuality } from './art.mjs';
import NeuralSculptures from './NeuralSculptures';
import { StudioEnvironment, StudioFinish, Atmosphere } from './StudioLighting';

const haloVertex = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const haloFragment = `uniform vec3 tint; uniform float strength; varying vec2 vUv;
void main(){ float d=length(vUv-.5)*2.; float glow=pow(max(0.,1.-d),3.); float ring=exp(-pow((d-.28)*17.,2.))*.06; gl_FragColor=vec4(tint*strength,(glow+ring)*.42); }`;
function Glow({ color, scale = 6, strength = 1, floor = false }) {
  const ref = useRef(null);
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { tint: {value:new THREE.Color(color)}, strength:{value:strength} },
    vertexShader:haloVertex,fragmentShader:haloFragment,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
  }), [color,strength]);
  useEffect(()=>()=>material.dispose(),[material]);
  useFrame(({camera})=>{if(!floor&&ref.current)ref.current.quaternion.copy(camera.quaternion);});
  return <mesh ref={ref} material={material} scale={scale} rotation={floor?[-Math.PI/2,0,0]:[0,0,0]}><planeGeometry args={[1,1]}/></mesh>;
}
function Synapses({ network, motion, selected, pathId, controller }) {
  const geometry=useMemo(()=>{
    const positions=[],progress=[],colors=[],phase=[],endpoints=[],pathMasks=[],indices=[],lookup=new Map(network.stations.map(n=>[n.id,n]));
    network.edges.forEach((edge,index)=>{
      const a=lookup.get(edge.from), b=lookup.get(edge.to), p=new THREE.Vector3(...a.position), q=new THREE.Vector3(...b.position);
      const mid=p.clone().lerp(q,.5); mid.y-=1.5+Math.sin(index*1.72)*.9; mid.z+=Math.sin(index*.91)*1.1;
      const curve=new THREE.CatmullRomCurve3([p,p.clone().lerp(mid,.55),mid,mid.clone().lerp(q,.45),q]);
      const tube=new THREE.TubeGeometry(curve,40,.038,5,false),offset=positions.length/3,color=new THREE.Color(a.layer===b.layer?'#537d7a':a.layer===1?'#ae8b68':'#6db9a8');
      positions.push(...tube.attributes.position.array);
      const pathMask=network.paths.reduce((mask,path,i)=>mask+(edge.pathIds.includes(path.id)?2**i:0),0);
      for(let i=0;i<tube.attributes.position.count;i++){progress.push(tube.attributes.uv.getX(i));colors.push(color.r,color.g,color.b);phase.push((index*.327)%1);endpoints.push(network.stations.indexOf(a),network.stations.indexOf(b));pathMasks.push(pathMask);}
      for(const i of tube.index.array)indices.push(i+offset);
      tube.dispose();
    });
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('aProgress',new THREE.Float32BufferAttribute(progress,1));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setAttribute('aPhase',new THREE.Float32BufferAttribute(phase,1));g.setAttribute('aEndpoints',new THREE.Float32BufferAttribute(endpoints,2));g.setAttribute('aPathMask',new THREE.Float32BufferAttribute(pathMasks,1));g.setIndex(indices);return g;
  },[network]);
  const material=useMemo(()=>new THREE.ShaderMaterial({
    uniforms:{time:{value:0},selectedIndex:{value:-1},pathIndex:{value:-1},hotIndex:{value:-1},hotAmount:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,toneMapped:false,
    vertexShader:`attribute float aProgress;attribute float aPhase;attribute float aPathMask;attribute vec2 aEndpoints;varying vec2 vEndpoints;varying float vPathMask;varying float vProgress;varying float vPhase;varying vec3 vColor;varying float vDistance;void main(){vProgress=aProgress;vPhase=aPhase;vColor=color;vEndpoints=aEndpoints;vPathMask=aPathMask;vec4 p=modelViewMatrix*vec4(position,1.);vDistance=length(p.xyz);gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform float time;uniform float selectedIndex;uniform float pathIndex;uniform float hotIndex;uniform float hotAmount;varying vec2 vEndpoints;varying float vPathMask;varying float vProgress;varying float vPhase;varying vec3 vColor;varying float vDistance;void main(){float p=fract(vProgress-time*.11+vPhase);float pulse=exp(-pow((p-.5)*38.,2.));float tail=exp(-pow((p-.56)*13.,2.))*.35;float edge=sin(vProgress*3.14159);float fade=exp(-vDistance*.006);float linked=1.-step(.1,min(abs(selectedIndex-vEndpoints.x),abs(selectedIndex-vEndpoints.y)));float inPath=mod(floor(vPathMask/pow(2.,max(pathIndex,0.))),2.);float focus=pathIndex<0.?(selectedIndex<0.?1.:mix(.18,1.6,linked)):mix(.08,1.9,inPath);float accent=pathIndex<0.?linked:inPath;float near=1.-step(.1,min(abs(hotIndex-vEndpoints.x),abs(hotIndex-vEndpoints.y)));focus*=mix(1.,mix(.45,2.6,near),hotAmount);accent=max(accent,near*hotAmount);gl_FragColor=vec4(mix(vColor,vec3(.9,.83,.57),accent*.4)*(.6+pulse*4.+tail),(.32+pulse*.65)*fade*(.4+edge*.6)*focus);}`,
  }),[]);
  useEffect(()=>{material.uniforms.selectedIndex.value=network.stations.findIndex(n=>n.id===selected);},[material,network,selected]);
  useEffect(()=>{material.uniforms.pathIndex.value=network.paths.findIndex(path=>path.id===pathId);},[material,network,pathId]);
  useFrame((_,delta)=>{
    const u=material.uniforms,hot=controller.exploring?-1:network.stations.findIndex(n=>n.id===controller.hot);
    if(hot>=0)u.hotIndex.value=hot;
    u.hotAmount.value+=((hot>=0?1:0)-u.hotAmount.value)*(1-Math.exp(-Math.min(delta,.05)*9));
    if(motion)u.time.value+=Math.min(delta,.05)*(1+u.hotAmount.value);
  });
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  useEffect(()=>()=>material.dispose(),[material]);
  return <mesh geometry={geometry} material={material}/>;
}
function Ground({ layers }) {
  const material=useMemo(()=>new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec3 vWorld;varying float vDepth;void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;vec4 view=viewMatrix*p;vDepth=-view.z;gl_Position=projectionMatrix*view;}`,
    fragmentShader:`varying vec3 vWorld;varying float vDepth;void main(){vec2 p=vWorld.xz;float h=sin(p.x*.16)*cos(p.y*.12)*3.+sin(p.y*.29+p.x*.09);float line=abs(fract(h*2.)-.5);float contour=1.-smoothstep(.0,fwidth(h)*2.+.02,line);float fade=exp(-length(p)*.055);vec3 base=vec3(.0021,.0048,.008);vec3 color=base+vec3(.006,.016,.014)*contour*fade;gl_FragColor=vec4(mix(color,base,smoothstep(35.,115.,vDepth)),1.-smoothstep(55.,110.,vDepth));}`,
  }),[]);
  useEffect(()=>()=>material.dispose(),[material]);
  return <group><mesh rotation={[-Math.PI/2,0,0]} position={[0,-3.8,0]} material={material}><planeGeometry args={[1000,1000]}/></mesh>{layers.map(layer=><group key={layer.id} position={[layer.x,-3.76,0]}><Glow color={layer.color} scale={33} strength={.1} floor/><mesh rotation={[-Math.PI/2,0,0]} scale={[1,2.15,1]}><ringGeometry args={[7.97,8,100]}/><meshBasicMaterial color={layer.color} transparent opacity={.12} side={THREE.DoubleSide} depthWrite={false} forceSinglePass/></mesh><mesh rotation={[-Math.PI/2,0,0]} scale={[1,2.15,1]}><ringGeometry args={[8.2,8.21,100]}/><meshBasicMaterial color={layer.color} transparent opacity={.06} side={THREE.DoubleSide} depthWrite={false} forceSinglePass/></mesh></group>)}</group>;
}
function Dust({ count }) {
  const geometry=useMemo(()=>{
    const positions=new Float32Array(count*3);
    for(let i=0;i<count;i++){positions[i*3]=Math.sin(i*127.1)*47;positions[i*3+1]=Math.sin(i*43.83)*14+6;positions[i*3+2]=Math.cos(i*73.31)*37;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(positions,3));return g;
  },[count]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <points geometry={geometry}><pointsMaterial size={.045} color="#8dbaae" transparent opacity={.25} sizeAttenuation depthWrite={false}/></points>;
}
function Signal({ controller }) {
  const ref=useRef(null), geometry=useMemo(()=>{
    const g=new THREE.BufferGeometry(),positions=new Float32Array(48*3),colors=new Float32Array(48*3);
    for(let i=0;i<48;i++){positions.set(controller.position,i*3);const c=new THREE.Color('#ddf9cf').multiplyScalar((1-i/48)**2*1.6);colors.set([c.r,c.g,c.b],i*3);}
    g.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(colors,3));return g;
  },[controller]);
  useFrame(()=>{
    ref.current.position.set(...controller.position);
    const a=geometry.attributes.position, p=controller.position;
    if(Math.hypot(a.array[0]-p[0],a.array[1]-p[1],a.array[2]-p[2])>.015){a.array.copyWithin(3,0,a.array.length-3);a.array.set(p,0);a.needsUpdate=true;geometry.computeBoundingSphere();}
  });
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <><line geometry={geometry}><lineBasicMaterial vertexColors transparent opacity={.85} toneMapped={false} depthWrite={false}/></line><group ref={ref}><Glow color="#e3ffc5" scale={3.8} strength={2.7}/><mesh><sphereGeometry args={[.16,16,16]}/><meshBasicMaterial color={[3,3.3,2.4]} toneMapped={false}/></mesh><mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.36,.013,5,50]}/><meshBasicMaterial color="#f2d4a8" toneMapped={false}/></mesh></group></>;
}
function Rig({ controller, network, exploring, selected, pathId, previewId, motion, labels, root, onNear, onHot }) {
  const {camera,size,invalidate,gl}=useThree(), target=useRef(new THREE.Vector3()), destination=useRef(new THREE.Vector3()), projection=useRef(new THREE.Vector3()), focus=useRef(new THREE.Vector3()), bounds=useRef({left:0,width:size.width});
  const ticking=useRef(0), sceneTime=useRef(0);
  const placements=useMemo(()=>network.stations.map(station=>({station,x:0,y:0,z:0,distance:0,priority:0,height:92,width:218})),[network]);
  const pathStations=useMemo(()=>pathId?new Set(network.paths.find(path=>path.id===pathId)?.items.map(item=>item.stationId)):null,[network,pathId]);
  const pathView=useMemo(()=>evidencePathView(network,pathId,size.width/size.height),[network,pathId,size.width,size.height]);
  const occupied=useRef([]);
  useEffect(()=>{controller.invalidate=invalidate;return()=>{controller.invalidate=()=>{};};},[controller,invalidate]);
  useEffect(()=>{const viewport=root.current?.getBoundingClientRect(), canvas=gl.domElement.getBoundingClientRect();bounds.current={left:canvas.left-(viewport?.left||0),width:viewport?.width||size.width};},[size,exploring,gl,root]);
  useFrame((state,frameDelta)=>{
    const dt=Math.min(frameDelta,.05), k=controller.held;
    // DOM focus is immediate; Fiber can receive the React preview prop a frame later.
    const focused=document.activeElement;
    const activePreview=focused?.classList.contains('neural-station-label')?focused.dataset.station:root.current?.querySelector('.neural-station-label:hover')?.dataset.station || previewId;
    const reading=!!activePreview&&!selected&&!k.size&&!controller.travel.length;
    if(motion)sceneTime.current+=dt;
    let moving=false;
    if(exploring&&!controller.blocked){
      const input={x:Number(k.has('d')||k.has('arrowright'))-Number(k.has('a')||k.has('arrowleft')),z:Number(k.has('s')||k.has('arrowdown'))-Number(k.has('w')||k.has('arrowup'))};
      if(input.x||input.z){controller.position=moveSignal(controller.position,input,dt,controller.azimuth);controller.travel=[];moving=true;}
    }
    if(exploring&&controller.travel.length){
      const next=controller.travel[0], p=controller.position, distance=Math.hypot(next[0]-p[0],next[1]-p[1],next[2]-p[2]), step=dt*16;
      if(distance<=step){controller.position=[...next];controller.travel.shift();}else{const t=step/distance;controller.position=[p[0]+(next[0]-p[0])*t,p[1]+(next[1]-p[1])*t,p[2]+(next[2]-p[2])*t];}moving=true;
    }
    if(exploring){
      const picked=network.stations.find(n=>n.id===selected);
      focus.current.set(...(picked?picked.position:controller.position));
      if(!reading)target.current.lerp(focus.current,1-Math.exp(-dt*3.5));
      const distance=picked?controller.distance*.83:pathView?Math.min(120,controller.distance*pathView.distance/25):controller.distance;
      destination.current.set(target.current.x+Math.sin(controller.azimuth)*distance,target.current.y+Math.sin(controller.elevation)*distance,target.current.z+Math.cos(controller.azimuth)*distance);
      // Leave room for the HTML inspector on wide screens.
      if(picked&&size.width>900)destination.current.x+=5;
    }else{
      const {pointer,lean}=controller, ease=1-Math.exp(-dt*3), narrow=size.width<650, t=sceneTime.current*.045;
      lean.x+=((motion?pointer.x:0)-lean.x)*ease;lean.y+=((motion?pointer.y:0)-lean.y)*ease;
      // A released swipe keeps some speed, then the view drifts back so the name stays readable.
      if(motion&&!controller.dragging){controller.spin+=controller.spinSpeed*dt;controller.spinSpeed*=Math.exp(-dt*2.4);controller.spin=Math.atan2(Math.sin(controller.spin),Math.cos(controller.spin))*Math.exp(-dt*.3);}
      target.current.set(narrow?-1:4,0,narrow?0:-1);
      const [x,y,z]=narrow?[28,31,43]:[20+Math.sin(t)*1.2,17.5,32+Math.cos(t)*1.2];
      const turn=controller.spin+lean.x*.2, away=1+controller.depart*.5, c=Math.cos(turn), s=Math.sin(turn);
      destination.current.set(target.current.x+(x*c+z*s)*away,y*away-lean.y*3,target.current.z+(z*c-x*s)*away);
    }
    const settling=!reading&&camera.position.distanceToSquared(destination.current)>.0005;
    if(!reading){
      if(!motion&&!exploring)camera.position.copy(destination.current);
      else camera.position.lerp(destination.current,1-Math.exp(-dt*(exploring?3.2:controller.dragging?14:2.2)));
    }
    camera.lookAt(target.current);camera.updateMatrixWorld();
    for(const item of placements){
      const station=item.station;
      const element=labels.current.get(station.id);
      // Read sizes before any label writes so expanded text participates in collision checks.
      item.width=element?.offsetWidth || (bounds.current.width<=700?184:218);
      item.height=element?.offsetHeight || item.height;
      projection.current.set(station.position[0],station.position[1]+station.radius+.7,station.position[2]).project(camera);
      item.x=(projection.current.x*.5+.5)*size.width;item.y=(-projection.current.y*.5+.5)*size.height;item.z=projection.current.z;
      item.distance=camera.position.distanceToSquared(focus.current.set(...station.position));
      item.priority=station.id===selected?0:station.id===activePreview?1:pathStations?.has(station.id)?2:station.id===controller.nearest?3:station.id==='project-churn'?4:5;
    }
    placements.sort((a,b)=>a.priority-b.priority||a.distance-b.distance);occupied.current.length=0;
    const canvasRect=gl.domElement.getBoundingClientRect();
    const blocks=exploring?[...root.current.querySelectorAll('.neural-path-explorer:not([hidden]),.neural-path-story:not([hidden])')].map(node=>{const r=node.getBoundingClientRect();return {left:r.left-canvasRect.left-8,right:r.right-canvasRect.left+8,top:r.top-canvasRect.top-8,bottom:r.bottom-canvasRect.top+8};}):[];
    occupied.current.push(...blocks);
    for(const {station,x,y,z,width,height,distance} of placements){
      const element=labels.current.get(station.id);if(!element)continue;
      const halfWidth=width/2;
      const right=exploring&&selected&&size.width>900?bounds.current.width-(bounds.current.width<=1100?395:440):bounds.current.width-16;
      let labelX=x,labelY=y;
      if(exploring&&station.id===activePreview){
        // Keep a focused/hovered label readable if the settling camera grazes a viewport edge.
        labelX=Math.max(halfWidth+17,Math.min(size.width-halfWidth-17,x));
        labelY=Math.max(labelY,(size.height<=650?80:bounds.current.width<=700?135:150)+height+8);
        for(const block of blocks)if(labelX+halfWidth+8>block.left&&labelX-halfWidth-8<block.right&&labelY-height-8<block.bottom&&labelY+26>block.top)labelY=block.top>size.height/2?block.top-28:block.bottom+height+10;
      }
      const rect={left:labelX-halfWidth-8,right:labelX+halfWidth+8,top:labelY-height-8,bottom:labelY+26};
      const overlaps=occupied.current.some(r=>rect.left<r.right&&rect.right>r.left&&rect.top<r.bottom&&rect.bottom>r.top);
      const allowed=exploring?(!pathStations||pathStations.has(station.id)||station.id===selected):['project-churn','credential-python','contact'].includes(station.id);
      const screenX=labelX+bounds.current.left, top=exploring?(size.height<=650?80:bounds.current.width<=700?135:150):70;
      const show=allowed&&!overlaps&&z<1&&z>-1&&labelX>halfWidth+8&&labelX<size.width-halfWidth-8&&screenX-halfWidth>(exploring?16:480)&&screenX+halfWidth<right&&labelY>top+height&&labelY<size.height-(exploring?(size.height<=650?120:210):150);
      if(show)occupied.current.push(rect);
      // Other names may not cover the signature sculpture itself.
      if(exploring&&station.id==='project-churn'&&z<1){
        const body=station.radius*.85*size.height/(2*Math.sqrt(distance)*Math.tan(camera.fov*Math.PI/360));
        projection.current.set(...station.position).project(camera);
        const centerX=(projection.current.x*.5+.5)*size.width,centerY=(-projection.current.y*.5+.5)*size.height;
        occupied.current.push({left:centerX-body,right:centerX+body,top:centerY-body,bottom:centerY+body});
      }
      element.style.transform=`translate3d(${labelX}px,${labelY}px,0) translate(-50%,-100%)`;
      element.style.display=show?'':'none';element.style.visibility=show?'visible':'hidden';
      element.style.opacity=show?'1':'0';
    }
    // The cell under the mouse lights its own connections and shows its name.
    let hot=null;
    if(!exploring&&controller.pointer.active&&!controller.dragging){
      const px=controller.pointer.clientX-canvasRect.left, py=controller.pointer.clientY-canvasRect.top;let best=Infinity;
      for(const {station,x,y,z,distance} of placements){
        const scale=size.height/(2*Math.sqrt(distance)*Math.tan(camera.fov*Math.PI/360)), gap=Math.hypot(x-px,y+(station.radius+.7)*scale*.85-py);
        if(z<1&&gap<Math.max(34,station.radius*scale*1.5)&&gap<best){best=gap;hot=station.id;}
      }
    }
    if(controller.hot!==hot){controller.hot=hot;onHot(hot);}
    const hotLabel=labels.current.get('hot-marker'), hotPlace=hot&&placements.find(item=>item.station.id===hot);
    if(hotLabel&&hotPlace)hotLabel.style.transform=`translate3d(${hotPlace.x}px,${hotPlace.y}px,0) translate(-50%,-100%)`;
    const signalLabel=labels.current.get('signal-marker');
    if(signalLabel){projection.current.set(...controller.position).project(camera);signalLabel.style.transform=`translate3d(${(projection.current.x*.5+.5)*size.width}px,${(-projection.current.y*.5+.5)*size.height-18}px,0) translate(-50%,-100%)`;signalLabel.style.display=projection.current.z<1?'':'none';}
    ticking.current+=dt;
    if(ticking.current>.15){
      ticking.current=0;root.current?.setAttribute('data-position',controller.position.map(n=>n.toFixed(2)).join(','));root.current?.setAttribute('data-camera',camera.position.toArray().map(n=>n.toFixed(2)).join(','));root.current?.setAttribute('data-heading',controller.azimuth.toFixed(3));
      if(exploring){const nearest=nearestStation(network.stations,controller.position);if(nearest&&controller.nearest!==nearest.id){controller.nearest=nearest.id;onNear(nearest.id);}}
    }
    if(motion||moving||settling)invalidate();
  });
  return null;
}
function Field(props) {
  const {invalidate}=useThree();
  useEffect(()=>{invalidate();},[invalidate,props.selected,props.lowPower,props.pathId,props.previewId]);
  return <><fogExp2 attach="fog" args={['#070f16',.008]}/><StudioEnvironment root={props.root}/><Atmosphere/><ambientLight intensity={.3} color="#8abebc"/><directionalLight position={[12,22,18]} intensity={3.8} color="#ffe4bc"/><directionalLight position={[-20,8,-14]} intensity={2.6} color="#60bca9"/><pointLight position={[15,5,12]} intensity={110} color="#b6ceff" distance={50}/><Ground layers={props.network.layers}/><Dust count={props.lowPower?280:850}/><Synapses network={props.network} motion={props.motion} selected={props.selected} pathId={props.pathId} controller={props.controller}/><NeuralSculptures {...props}/>{props.exploring&&<Signal controller={props.controller}/>}<Rig {...props}/><StudioFinish {...props}/></>;
}
export default function NeuralScene(props) {
  const listener=useRef(null),[software,setSoftware]=useState(false),[slow,setSlow]=useState(false);
  const quality=resolveQuality(props.quality,software,slow),lowPower=quality==='balanced';
  useEffect(()=>{props.root.current?.setAttribute('data-quality',quality);},[props.root,quality]);
  useEffect(()=>()=>listener.current?.(),[]);
  return <Canvas aria-hidden="true" camera={{position:[33,27,46],fov:46,near:.1,far:180}} dpr={lowPower ? .85 : [1,innerWidth<650?1.15:1.5]} frameloop={props.rendering?'demand':'never'} gl={{antialias:true,alpha:false,powerPreference:'high-performance',toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.1}} onCreated={({gl})=>{
    setSoftware(isSoftwareRenderer(gl.getContext()));
    gl.setClearColor('#070f16');const canvas=gl.domElement;
    const lost=event=>{event.preventDefault();props.onFailure();};canvas.addEventListener('webglcontextlost',lost);listener.current=()=>canvas.removeEventListener('webglcontextlost',lost);
  }}><Field {...props} lowPower={lowPower} onSlow={()=>setSlow(true)}/></Canvas>;
}
