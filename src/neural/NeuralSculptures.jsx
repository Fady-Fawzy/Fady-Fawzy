import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSculpture, membraneVertex, membraneFragment } from './art.mjs';

function SculptureBatch({ stations, family, lowPower, motion, onSelect, activeIds }) {
  const body=useRef(null), membrane=useRef(null), dendrites=useRef(null), lattice=useRef(null);
  const geometry=useMemo(()=>createSculpture(family),[family]);
  const skin=useMemo(()=>new THREE.ShaderMaterial({
    vertexShader:membraneVertex,fragmentShader:membraneFragment,uniforms:{time:{value:0}},
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,
  }),[]);
  useEffect(()=>()=>{Object.values(geometry).forEach(g=>g.dispose());skin.dispose();},[geometry,skin]);
  useLayoutEffect(()=>{
    const matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),scale=new THREE.Vector3(),color=new THREE.Color();
    stations.forEach((station,index)=>{
      q.setFromEuler(new THREE.Euler(.12*Math.sin(index),index*1.618,.1*Math.cos(index)));
      matrix.compose(new THREE.Vector3(...station.position),q,scale.setScalar(station.radius));
      for(const ref of [body,membrane,dendrites,lattice]){
        ref.current.setMatrixAt(index,matrix);ref.current.setColorAt(index,color.set(station.color).multiplyScalar(!activeIds||activeIds.has(station.id)?1:.24));
      }
    });
    for(const ref of [body,membrane,dendrites,lattice]){
      ref.current.instanceMatrix.needsUpdate=true;ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere();
    }
  },[stations,activeIds]);
  useFrame((_,dt)=>{if(motion)skin.uniforms.time.value+=Math.min(dt,.05);});
  const pick=event=>{event.stopPropagation();const station=stations[event.instanceId];if(station)onSelect(station.id);};
  return <>
    <instancedMesh ref={body} args={[geometry.body,null,stations.length]} onClick={pick}>
      {lowPower?<meshStandardMaterial color="#527d74" metalness={.4} roughness={.3} emissive="#75b79b" emissiveIntensity={.18}/>:<meshPhysicalMaterial color="#487767" metalness={.58} roughness={.3} clearcoat={.8} clearcoatRoughness={.2} emissive="#6bbca0" emissiveIntensity={.14} envMapIntensity={.9}/>}
    </instancedMesh>
    <instancedMesh ref={membrane} args={[geometry.membrane,skin,stations.length]} onClick={pick}/>
    <instancedMesh ref={dendrites} args={[geometry.dendrites,null,stations.length]} onClick={pick}>
      <meshStandardMaterial color="#bdd4ba" emissive="#58977c" emissiveIntensity={.45} metalness={.65} roughness={.27}/>
    </instancedMesh>
    <instancedMesh ref={lattice} args={[geometry.lattice,null,stations.length]}>
      <meshBasicMaterial color="#d7e5c0" transparent opacity={.75} toneMapped={false}/>
    </instancedMesh>
  </>;
}

function Halos({ stations, activeIds }) {
  const mesh=useRef(null);
  const material=useMemo(()=>new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,
    vertexShader:`varying vec2 vUv;varying vec3 vTint;
    void main(){vUv=uv;vTint=instanceColor;vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec2 vUv;varying vec3 vTint;void main(){float d=length(vUv-.5)*2.;float a=pow(max(0.,1.-d),4.);gl_FragColor=vec4(vTint,a*.23);}`,
  }),[]);
  useEffect(()=>()=>material.dispose(),[material]);
  useLayoutEffect(()=>{
    const matrix=new THREE.Matrix4(),color=new THREE.Color();
    stations.forEach((station,index)=>{
      matrix.makeScale(station.radius*7,station.radius*7,station.radius*7);matrix.setPosition(...station.position);
      mesh.current.setMatrixAt(index,matrix);mesh.current.setColorAt(index,color.set(station.color).multiplyScalar(!activeIds||activeIds.has(station.id)?1:.16));
    });
    mesh.current.instanceMatrix.needsUpdate=true;mesh.current.instanceColor.needsUpdate=true;mesh.current.computeBoundingSphere();
  },[stations,activeIds]);
  return <instancedMesh ref={mesh} args={[null,material,stations.length]}><planeGeometry args={[1,1]}/></instancedMesh>;
}

function Selection({ station, motion }) {
  const group=useRef(null);
  useFrame((_,dt)=>{if(motion&&group.current)group.current.rotation.y+=Math.min(dt,.05)*.15;});
  if(!station)return null;
  return <group position={station.position} scale={station.radius*2.6} ref={group}>
    <mesh rotation={[.2,.3,.5]}><torusGeometry args={[1,.008,4,96,Math.PI*1.6]}/><meshBasicMaterial color="#f6d5ab" toneMapped={false}/></mesh>
    <mesh rotation={[1.2,.5,-.4]}><torusGeometry args={[1.03,.006,4,96,Math.PI*1.3]}/><meshBasicMaterial color={station.color} toneMapped={false}/></mesh>
  </group>;
}

export default function NeuralSculptures({ network, selected, pathId, ...props }) {
  const activeIds=useMemo(()=>pathId?new Set([...(network.paths.find(path=>path.id===pathId)?.items.map(item=>item.stationId) || []),selected].filter(Boolean)):null,[network,pathId,selected]);
  return <>
    {network.layers.filter(layer=>layer.stations.length).map(layer=><SculptureBatch key={layer.id} family={layer.id} stations={layer.stations} activeIds={activeIds} {...props}/>)}
    <Halos stations={network.stations} activeIds={activeIds}/>
    <Selection station={network.stations.find(n=>n.id===selected)} motion={props.motion}/>
  </>;
}
