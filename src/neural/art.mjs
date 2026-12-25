import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function resolveQuality(preference, software, slow) {
  if (preference === 'cinematic' || preference === 'balanced') return preference;
  return software || slow ? 'balanced' : 'cinematic';
}

// Parallel-transport frames keep the dendrite round through every bend.
export function taperedBranch(curve, segments = 24, radius = .085, sides = 6) {
  const geometry = new THREE.TubeGeometry(curve, segments, 1, sides, false);
  const frames = curve.computeFrenetFrames(segments, false), p = geometry.attributes.position;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, center = curve.getPointAt(t);
    const thickness = radius * (.035 + .965 * Math.pow(1 - t, .85));
    for (let j = 0; j <= sides; j++) {
      const angle = j / sides * Math.PI * 2;
      const offset = frames.normals[i].clone().multiplyScalar(-Math.cos(angle) * thickness)
        .addScaledVector(frames.binormals[i], Math.sin(angle) * thickness).add(center);
      p.setXYZ(i * (sides + 1) + j, offset.x, offset.y, offset.z);
    }
  }
  p.needsUpdate = true;geometry.computeVertexNormals();return geometry;
}

export function createSculpture(family) {
  const config = {learn:[5,.88,.17],field:[4,1.2,.12],build:[7,1,.09],connect:[3,1.08,.2]}[family];
  const [arms, stretch, fold] = config;
  const body = new THREE.SphereGeometry(.75, 40, 24), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p,i), angle = Math.atan2(v.z,v.x), latitude = v.y / .75;
    const warp = 1 + fold * Math.sin(angle * arms + latitude * 2) * (1 - latitude * latitude)
      + .035 * Math.sin(angle * 13 + latitude * 16);
    p.setXYZ(i,v.x * warp,v.y * stretch,v.z * warp);
  }
  body.computeVertexNormals();
  const membrane = body.clone();membrane.scale(1.16,1.16,1.16);
  const branches = [], filaments = [];
  for (let i = 0; i < arms; i++) {
    const angle = i / arms * Math.PI * 2, lift = Math.sin(i * 2.4 + arms) * .65;
    const radial = (r, a, y) => new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);
    const start = radial(.56,angle,lift*.25), bend = radial(1.16,angle+.17,lift), tip = radial(2.15,angle+.4,lift*1.7);
    branches.push(taperedBranch(new THREE.CatmullRomCurve3([start,bend,tip]),22,.105,6));
    for (const side of [-1,1]) {
      const fork = radial(2.42,angle+.4+side*.24,lift*1.7+side*.38);
      branches.push(taperedBranch(new THREE.CatmullRomCurve3([bend,tip.clone().lerp(fork,.55),fork]),15,.04,5));
    }
    // Traced internal fibers are visible through the Fresnel membrane.
    const points = [];
    for (let j = 0; j <= 64; j++) {
      const t=j/64, a=t*Math.PI*2+angle, radius=.5+.13*Math.sin(t*Math.PI*4+angle);
      points.push(new THREE.Vector3(Math.cos(a)*radius,Math.sin(a)*radius*stretch,Math.sin(a*2+angle)*.35));
    }
    filaments.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),64,.012,4,false));
  }
  const dendrites=mergeGeometries(branches), lattice=mergeGeometries(filaments);
  [...branches,...filaments].forEach(g=>g.dispose());
  return {body,membrane,dendrites,lattice};
}

export const membraneVertex = `
varying vec3 vNormal; varying vec3 vView; varying vec3 vLocal; varying vec3 vTint;
void main(){
  vec4 p=vec4(position,1.);vec3 n=normal;
  #ifdef USE_INSTANCING
    p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vTint=instanceColor;
  #else
    vTint=vec3(.6,.9,.8);
  #endif
  vec4 view=modelViewMatrix*p;vNormal=normalize(normalMatrix*n);vView=-view.xyz;vLocal=position;
  gl_Position=projectionMatrix*view;
}`;

export const membraneFragment = `
uniform float time; varying vec3 vNormal; varying vec3 vView; varying vec3 vLocal; varying vec3 vTint;
void main(){
  float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vView))),2.4);
  float vein=pow(.5+.5*sin(vLocal.y*36.+sin(vLocal.x*19.+time*.3)*2.+vLocal.z*12.),14.);
  float breath=.9+.1*sin(time*.65+vLocal.y*3.);
  gl_FragColor=vec4(vTint*(.65+rim*1.3+vein*.35)*breath,.025+rim*.45+vein*.06);
}`;
