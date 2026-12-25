// The field is a content map. Edges express navigation, never model predictions.
export const LAYERS = [
  { id: 'learn', label: 'Learning', subtitle: 'Where it begins', x: -21, color: '#9ae5ca' },
  { id: 'field', label: 'Fieldwork', subtitle: 'Beyond the classroom', x: -8, color: '#e5b58b' },
  { id: 'build', label: 'Building', subtitle: 'Ideas, made useful', x: 7, color: '#b5f3dd' },
  { id: 'connect', label: 'Connecting', subtitle: 'What comes next', x: 22, color: '#c3d9ff' },
];
const shortNames = { churn: 'Churn prediction', waste: 'Waste vision', inventory: 'Inventory assistant', wasla: 'WASLA', mockmate: 'MockMate', medbyte: 'MedByte SVD', nurse: 'Nurse robot', flowchart: 'Flowchart studio', restaurant: 'Restaurant systems', alu: 'FPGA logic', lampshade: 'Circular design', sdg: 'SDG 9 research', atr: 'ATR internship', ml: 'Machine learning', python: 'Python foundations', fcc: 'Data analysis', depi: 'Power BI', 'depi-leader': 'Team leadership', 'ml-internship': 'ML in the field', 'depi-experience': 'Data & leadership', 'research-experience': 'Memory research', 'ieee-experience': 'IEEE CUSB', 'electrical-experience': 'Electrical systems', 'production-experience': 'Production floor' };
export function isSoftwareRenderer(context) {
  const info = context.getExtension('WEBGL_debug_renderer_info');
  return !!info && /swiftshader|llvmpipe|software|basic render/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL));
}
const safeId = value => String(value).replace(/[^a-zA-Z0-9_-]/g, '-');
export function movementKey(event) {
  return /^Key[WASDE]$/.test(event.code || '') ? event.code.slice(3).toLowerCase() : (event.key || '').toLowerCase();
}
export function buildNetwork(content, projects) {
  const groups = [
    content.credentials.map(record => ({ kind: 'credential', record, id: 'credential-' + record.id, target: '#credential-' + record.id, label: shortNames[record.id] || record.shortTitle })),
    content.experience.map(record => ({ kind: 'experience', record, id: record.id, target: '#' + record.id, label: shortNames[record.id] || record.role })),
    projects.map(record => ({ kind: 'project', record, id: 'project-' + safeId(record.id), target: '#project-' + safeId(record.id), label: shortNames[record.id] || record.title })),
    [{ kind: 'about', id: 'about', target: '#about', label: 'The person' }, { kind: 'skills', id: 'skills', target: '#skills', label: 'The toolkit' }, { kind: 'contact', id: 'contact', target: '#contact', label: 'Let’s connect' }],
  ];
  const stations = groups.flatMap((group, layer) => group.map((entry, originalIndex) => {
    const signature=group.findIndex(n=>n.id==='project-churn'), center=Math.floor(group.length/2);
    const rank=originalIndex-(originalIndex>signature?1:0);
    const index=signature<0?originalIndex:originalIndex===signature?center:rank+(rank>=center?1:0);
    // Long layers use two columns. The signature project stands alone between them, with room in front of it.
    const long=group.length>8, step=index-center, reach=Math.abs(step);
    const offsetX=!long?Math.sin(index * 2.1 + layer) * 1.8:signature>=0&&!step?0:index%2?4.2:-4.2;
    const depth=long&&signature>=0
      ? Math.sign(step)*(reach?6+(reach-1)*Math.min(2.2,11/Math.max(1,center-1)):0)
      : (index - (group.length - 1) / 2) * Math.min(5.6, 33 / Math.max(1, group.length - 1));
    return ({
    ...entry, recordId: entry.record?.id || entry.id, layer, color: LAYERS[layer].color,
    summary: entry.record?.description || entry.record?.subject || entry.record?.company || ({about:'Computer Engineering student, working toward Machine Learning.',skills:'Tools connected to projects, fieldwork and learning.',contact:'Ideas, opportunities and projects. Start a conversation.'}[entry.kind] || ''),
    position: [LAYERS[layer].x + offsetX, 1.4 + Math.sin(index * 1.7 + layer) * 1.35, depth],
    radius: entry.id === 'project-churn' ? 2.4 : entry.id === 'contact' ? 1.08 : .82 + (index % 3) * .1,
  });}));
  const edges = [], seen = new Map();
  const connect = (a, b, pathId) => {
    if (!a || !b || a.id === b.id) return;
    const key = [a.id, b.id].sort().join('|');
    let edge=seen.get(key);
    if(!edge){edge={from:a.id,to:b.id,pathIds:[]};seen.set(key,edge);edges.push(edge);}
    if(pathId&&!edge.pathIds.includes(pathId))edge.pathIds.push(pathId);
  };
  const layers = LAYERS.map((layer, index) => ({ ...layer, stations: stations.filter(n => n.layer === index) }));
  layers.forEach((layer, index) => {
    const next = layers.slice(index + 1).find(item => item.stations.length)?.stations;
    layer.stations.forEach((station, i) => {
      connect(station, layer.stations[i + 1]);
      if (next?.length) {
        const nearest = [...next].sort((a, b) => Math.abs(a.position[2] - station.position[2]) - Math.abs(b.position[2] - station.position[2]));
        connect(station, nearest[0]); connect(station, nearest[1]);
      }
    });
  });
  // Only canonical evidence refs express a relationship. Other edges remain wayfinding.
  const lookup=new Map(stations.map(station=>[station.kind+':'+station.recordId,station]));
  const byId=new Map(stations.map(station=>[station.id,station]));
  const paths=(content.evidenceTrails || []).flatMap(path=>{
    const used=new Set(),items=[];
    for(const ref of path.refs || []){
      const station=lookup.get(ref.kind+':'+ref.id);
      if(!station||used.has(station.id))continue;
      used.add(station.id);items.push({stationId:station.id,note:ref.note || station.summary,kind:station.kind});
    }
    if(!items.length)return [];
    for(let i=1;i<items.length;i++)connect(byId.get(items[i-1].stationId),byId.get(items[i].stationId),path.id);
    return [{id:path.id,label:path.label,summary:path.summary || '',items}];
  });
  return { stations, edges, layers, paths };
}
export function moveSignal(position, input, delta, heading = 0) {
  const length = Math.hypot(input.x, input.z); if (!length) return [...position];
  const speed = 8.5 * Math.min(Math.max(delta, 0), .1), x = input.x / length, z = input.z / length;
  return [Math.max(-29, Math.min(30, position[0] + (x * Math.cos(heading) + z * Math.sin(heading)) * speed)), position[1], Math.max(-23, Math.min(23, position[2] + (z * Math.cos(heading) - x * Math.sin(heading)) * speed))];
}
export function evidencePathView(network, pathId, aspect=1) {
  const path=network.paths.find(item=>item.id===pathId);
  if(!path)return null;
  const ids=new Set(path.items.map(item=>item.stationId)),stations=network.stations.filter(station=>ids.has(station.id));
  if(!stations.length)return null;
  const center=[0,1,2].map(axis=>(Math.min(...stations.map(station=>station.position[axis]))+Math.max(...stations.map(station=>station.position[axis])))/2);
  const radius=Math.max(...stations.map(station=>Math.hypot(...station.position.map((value,axis)=>value-center[axis]))+station.radius));
  return {center,distance:Math.min(110,Math.max(25,radius/(Math.tan(23*Math.PI/180)*Math.min(1,Math.max(.25,aspect))*.85)))};
}
export function nearestStation(stations, position) {
  let nearest = null, distance = Infinity;
  for (const station of stations) {
    const current = Math.hypot(station.position[0] - position[0], station.position[2] - position[2]);
    if (current < distance) { distance = current; nearest = station; }
  }
  return nearest;
}
export function findStationPath(network, start, end) {
  if (!network.stations.some(n => n.id === start) || !network.stations.some(n => n.id === end)) return [];
  const queue = [[start]], seen = new Set([start]);
  for (let index = 0; index < queue.length; index++) {
    const path = queue[index], last = path.at(-1); if (last === end) return path;
    for (const edge of network.edges) {
      const next = edge.from === last ? edge.to : edge.to === last ? edge.from : null;
      if (next && !seen.has(next)) { seen.add(next); queue.push([...path, next]); }
    }
  }
  return [];
}
