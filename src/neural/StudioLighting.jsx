import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export function StudioEnvironment({ root }) {
  const { gl, scene, invalidate }=useThree();
  useEffect(()=>{
    const previous=scene.environment, intensity=scene.environmentIntensity;
    const room=new RoomEnvironment(), generator=new THREE.PMREMGenerator(gl);
    const target=generator.fromScene(room,.04,.1,100,{size:128});
    scene.environment=target.texture;scene.environmentIntensity=.85;
    root.current?.setAttribute('data-environment','studio');invalidate();
    room.dispose();generator.dispose();
    return()=>{scene.environment=previous;scene.environmentIntensity=intensity;target.dispose();};
  },[gl,scene,invalidate,root]);
  return null;
}

export function Atmosphere() {
  const material=useMemo(()=>new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec3 vDirection;void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 vDirection;
    void main(){vec3 d=normalize(vDirection);float haze=exp(-pow((d.y-.08)*3.,2.));float aurora=pow(max(0.,sin(d.x*5.+d.z*3.+d.y*8.)),4.);vec3 ink=vec3(.005,.012,.021);vec3 atmosphere=vec3(.009,.031,.034)*haze+vec3(.012,.025,.022)*aurora*haze;gl_FragColor=vec4(ink+atmosphere,1.);}`,
  }),[]);
  useEffect(()=>()=>material.dispose(),[material]);
  return <mesh material={material}><sphereGeometry args={[110,24,16]}/></mesh>;
}

const filmShader={
  uniforms:{tDiffuse:{value:null},time:{value:0},amount:{value:.012}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time;uniform float amount;varying vec2 vUv;
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 p=vUv-.5;float edge=dot(p,p);vec2 offset=p*edge*.0015;
  vec3 c=texture2D(tDiffuse,vUv).rgb;c.r=texture2D(tDiffuse,vUv+offset).r;c.b=texture2D(tDiffuse,vUv-offset).b;
  c*=1.-edge*.32;c+=(hash(gl_FragCoord.xy+time)-.5)*amount;
  gl_FragColor=vec4(max(c,vec3(0.)),1.);}`,
};

export function StudioFinish({ rendering, root, onReady, lowPower, exploring, motion, onSlow, controller }) {
  const {gl,scene,camera,size,invalidate}=useThree(), count=useRef(0),first=useRef(false),elapsed=useRef(0);
  const timing=useRef({time:performance.now(),frames:0}), monitor=useRef({time:0,frames:0,reported:false});
  const pipeline=useMemo(()=>{
    if(lowPower)return null;
    const composer=new EffectComposer(gl), bloom=new UnrealBloomPass(new THREE.Vector2(800,600),.42,.65,1.05),film=new ShaderPass(filmShader);
    composer.addPass(new RenderPass(scene,camera));composer.addPass(bloom);composer.addPass(new OutputPass());composer.addPass(film);
    return {composer,bloom,film};
  },[gl,scene,camera,lowPower]);
  useEffect(()=>{root.current?.setAttribute('data-bloom',String(!!pipeline));invalidate();},[pipeline,root,invalidate]);
  useEffect(()=>{
    if(!pipeline)return;
    const ratio=Math.min(gl.getPixelRatio(),1.5);pipeline.composer.setPixelRatio(ratio);pipeline.composer.setSize(size.width,size.height);
    pipeline.bloom.setSize(size.width*ratio*.6,size.height*ratio*.6);invalidate();
  },[pipeline,gl,size,invalidate]);
  useEffect(()=>()=>{if(pipeline){pipeline.composer.passes.forEach(pass=>pass.dispose?.());pipeline.composer.dispose();}},[pipeline]);
  useEffect(()=>{const previous=gl.info.autoReset;gl.info.autoReset=false;return()=>{gl.info.autoReset=previous;};},[gl]);
  useEffect(()=>{monitor.current={time:0,frames:0,reported:false};},[exploring,motion,lowPower,rendering]);
  useFrame((_,delta)=>{
    if(!rendering)return;
    // The opening idles at about 30 frames a second and runs at full rate while someone plays with it.
    const idle=!exploring&&first.current&&!controller.dragging&&!controller.pointer.active&&Math.abs(controller.spinSpeed)<.05;
    elapsed.current+=delta;if(idle&&elapsed.current<1/34)return;elapsed.current=0;
    gl.info.reset();
    if(pipeline){if(motion)pipeline.film.uniforms.time.value+=Math.min(delta,.05)*17;pipeline.composer.render(delta);}else gl.render(scene,camera);
    count.current++;timing.current.frames++;
    if(!first.current){first.current=true;onReady();}
    if(count.current%10===0){
      root.current?.setAttribute('data-frames',String(count.current));root.current?.setAttribute('data-draw-calls',String(gl.info.render.calls));
      root.current?.setAttribute('data-triangles',String(gl.info.render.triangles));
    }
    const now=performance.now();
    if(now-timing.current.time>2000){root.current?.setAttribute('data-fps',(timing.current.frames*1000/(now-timing.current.time)).toFixed(1));timing.current={time:now,frames:0};}
    // Only continuous, visible exploration is a valid FPS sample. Demand-idle
    // and reduced-motion gaps must never count as slow GPU frames.
    if(exploring&&motion&&!lowPower&&!monitor.current.reported){
      const sample=monitor.current;if(!sample.time)sample.time=now;sample.frames++;
      if(now-sample.time>5000&&sample.frames>30){sample.reported=true;if(sample.frames*1000/(now-sample.time)<24)onSlow();}
    }
  },1);
  return null;
}
