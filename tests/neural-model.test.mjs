import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { buildNetwork, moveSignal, nearestStation, findStationPath, movementKey, evidencePathView, isSoftwareRenderer } from '../src/neural/model.mjs';
const C = createRequire(import.meta.url)('../portfolio-content.js');
test('path overview frames only evidence members and gives portrait screens more viewing distance', () => {
  const fixture={stations:[{id:'a',position:[-10,0,0],radius:1},{id:'b',position:[10,0,0],radius:1},{id:'unrelated',position:[100,100,100],radius:10}],paths:[{id:'pair',items:[{stationId:'a'},{stationId:'b'}]}]};
  const wide=evidencePathView(fixture,'pair',1),portrait=evidencePathView(fixture,'pair',.5);
  assert.deepEqual(wide.center,[0,0,0]);
  assert.ok(portrait.distance>wide.distance*1.9);
  assert.ok(Number.isFinite(portrait.distance)&&portrait.distance<130);
  assert.equal(evidencePathView(fixture,'missing',1),null);
});
test('Python traces only its four explicit evidence records with meaningful connecting edges', () => {
  const graph=buildNetwork(C,C.projects), path=graph.paths.find(p=>p.id==='python');
  assert.deepEqual(path.items.map(item=>item.stationId),['credential-python','credential-fcc','ml-internship','project-churn']);
  assert.equal(path.items[2].note,'Commercial datasets and reproducible ML');
  for(const [from,to] of [['credential-python','credential-fcc'],['credential-fcc','ml-internship'],['ml-internship','project-churn']]) {
    assert.ok(graph.edges.some(edge=>[edge.from,edge.to].includes(from)&&[edge.from,edge.to].includes(to)&&edge.pathIds.includes('python')));
  }
  assert.ok(graph.edges.filter(edge=>edge.pathIds.includes('python')).every(edge=>path.items.some(item=>item.stationId===edge.from)&&path.items.some(item=>item.stationId===edge.to)));
  assert.ok(graph.stations.find(s=>s.id==='project-churn').summary.includes('prediction'));
});
test('evidence paths omit archived, unknown and duplicate records without inventing connections', () => {
  const projects=C.projects.filter(p=>p.id!=='churn');
  const content={...C,evidenceTrails:[...C.evidenceTrails,{id:'mixed',label:'Mixed',summary:'Existing records only',refs:[{kind:'project',id:'missing',note:'Unknown'},{kind:'project',id:'nurse',note:'Real'},{kind:'project',id:'nurse',note:'Duplicate'}]},{id:'empty',label:'Empty',refs:[{kind:'project',id:'missing'}]}]};
  const graph=buildNetwork(content,projects), python=graph.paths.find(p=>p.id==='python');
  assert.deepEqual(python.items.map(item=>item.stationId),['credential-python','credential-fcc','ml-internship']);
  assert.deepEqual(graph.paths.find(p=>p.id==='mixed').items.map(item=>item.stationId),['project-nurse']);
  assert.equal(graph.paths.some(p=>p.id==='empty'),false);
  assert.equal(graph.edges.some(edge=>edge.from==='project-churn'||edge.to==='project-churn'),false);
  assert.deepEqual(graph.paths.find(p=>p.id==='verilog').items.map(item=>item.stationId),['project-alu']);
  assert.equal(graph.edges.some(edge=>edge.pathIds.includes('verilog')),false);
  assert.equal(new Set(graph.edges.map(e=>[e.from,e.to].sort().join('|'))).size,graph.edges.length);
  assert.deepEqual(buildNetwork({...C,evidenceTrails:undefined},projects).paths,[]);
});
test('the ML signature has a central, larger position without losing other project stations', () => {
  const graph=buildNetwork(C,C.projects), main=graph.stations.find(n=>n.id==='project-churn');
  assert.ok(Math.abs(main.position[2])<3);
  assert.ok(main.radius>=2.3);
  const positions=graph.layers[2].stations.map(n=>n.position[2]);
  assert.equal(new Set(positions).size, C.projects.length);
});
test('sculptures in a long project layer never touch each other', () => {
  const { stations } = buildNetwork(C, C.projects);
  stations.forEach((a, i) => stations.slice(i + 1).forEach(b => {
    const gap = Math.hypot(...a.position.map((value, axis) => value - b.position[axis])) - a.radius - b.radius;
    assert.ok(gap > 2, a.id + ' and ' + b.id + ' are ' + gap.toFixed(2) + ' apart');
  }));
});
test('a visitor starts beside the signature project, not inside a neighbour', () => {
  const { stations } = buildNetwork(C, C.projects), main = stations.find(n => n.id === 'project-churn');
  assert.equal(nearestStation(stations, [main.position[0], main.position[1], main.position[2] + main.radius + 1.5]).id, main.id);
});
test('software renderers are recognised, including the Windows fallback driver', () => {
  const context = name => ({ getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }), getParameter: () => name });
  for (const name of ['ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))', 'llvmpipe (LLVM 15)', 'ANGLE (Microsoft, Microsoft Basic Render Driver)']) assert.equal(isSoftwareRenderer(context(name)), true);
  assert.equal(isSoftwareRenderer(context('ANGLE (NVIDIA GeForce RTX 3060)')), false);
  assert.equal(isSoftwareRenderer({ getExtension: () => null }), false);
});
test('physical game keys work with Arabic keyboard layouts and release consistently', () => {
  assert.equal(movementKey({code:'KeyW',key:'ص'}),'w');
  assert.equal(movementKey({code:'KeyA',key:'ش'}),'a');
  assert.equal(movementKey({code:'KeyE',key:'ث'}),'e');
  assert.equal(movementKey({code:'ArrowUp',key:'ArrowUp'}),'arrowup');
  assert.equal(movementKey({code:'KeyW',key:'W'}),'w');
});

test('every real document, experience and current project is reachable from the ML project', () => {
  const graph = buildNetwork(C, C.projects);
  assert.equal(graph.stations.filter(n => n.kind === 'credential').length, 6);
  assert.equal(graph.stations.filter(n => n.kind === 'experience').length, C.experience.length);
  assert.equal(graph.stations.filter(n => n.kind === 'project').length, 12);
  assert.equal(new Set(graph.stations.map(n => n.id)).size, graph.stations.length);
  for (const station of graph.stations) {
    const path = findStationPath(graph, 'project-churn', station.id);
    assert.equal(path[0], 'project-churn'); assert.equal(path.at(-1), station.id);
    assert.ok(station.position.every(Number.isFinite));
  }
});
test('archived projects leave no stations or dangling links, owner records remain navigable', () => {
  const projects = C.mergeProjects([{id:'archive',schemaVersion:2,canonicalId:'churn',archived:true},{id:'custom',title:'Owner project',category:'ai',year:'2026',description:'Owner content'}]);
  const graph = buildNetwork(C, projects), ids = new Set(graph.stations.map(n => n.id));
  assert.equal(ids.has('project-churn'), false); assert.equal(ids.has('project-custom'), true);
  for (const edge of graph.edges) {assert.ok(ids.has(edge.from));assert.ok(ids.has(edge.to));}
  for (const station of graph.stations) assert.ok(findStationPath(graph, graph.stations[0].id, station.id).length);
  assert.deepEqual(findStationPath(graph,'project-churn','about'),[]);
});
test('diagonal travel has the same speed as straight travel and is frame-rate independent', () => {
  const start=[0,1,0], straight=moveSignal(start,{x:1,z:0},.05,0), diagonal=moveSignal(start,{x:1,z:1},.05,0);
  const distance = p => Math.hypot(p[0], p[2]);
  assert.ok(Math.abs(distance(straight)-distance(diagonal))<1e-9);
  let a=start,b=start;
  for(let i=0;i<60;i++) a=moveSignal(a,{x:0,z:-1},1/60,0);
  for(let i=0;i<30;i++) b=moveSignal(b,{x:0,z:-1},1/30,0);
  assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])<1e-8);
  assert.deepEqual(moveSignal(start,{x:0,z:0},1,0),start);
});
test('world limits, long frame stalls and nearest-station inspection stay safe', () => {
  let position=[0,1,0];
  for(let i=0;i<10000;i++) position=moveSignal(position,{x:1,z:1},.1,0);
  assert.ok(position[0]<=30 && position[2]<=23);
  assert.ok(Math.hypot(...moveSignal([0,0,0],{x:1,z:0},20,0))<2);
  const graph=buildNetwork(C,C.projects), station=graph.stations.find(n=>n.id==='project-churn');
  assert.equal(nearestStation(graph.stations,station.position).id,station.id);
  assert.equal(nearestStation([],station.position),null);
});
