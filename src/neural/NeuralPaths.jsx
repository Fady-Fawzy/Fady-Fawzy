const evidenceKinds={credential:'Learning',experience:'Fieldwork',project:'Build'};

export default function NeuralPaths({ network, path, hidden, onPath, onStation }) {
  const stations=new Map(network.stations.map(station=>[station.id,station]));
  return <>
    <div className="neural-path-explorer" hidden={hidden} role="group" aria-label="Trace a tool in the network">
      <span className="neural-small-label">FOLLOW THE EVIDENCE</span>
      <div className="neural-path-tools">
        <button type="button" aria-pressed={!path} onClick={event=>onPath(null,event.currentTarget)}>Free explore</button>
        {network.paths.map(item=><button type="button" key={item.id} aria-pressed={path?.id===item.id} aria-controls="neuralPathStory" onClick={event=>onPath(item.id,event.currentTarget)}>{item.label}</button>)}
      </div>
    </div>
    {path&&<aside id="neuralPathStory" className="neural-path-story" hidden={hidden} aria-labelledby="neuralPathTitle">
      <div className="neural-path-heading"><h2 id="neuralPathTitle">{path.label}<span> / {path.items.length} {path.items.length===1?'connection':'connections'}</span></h2><p>{path.summary}</p></div>
      <ol className="neural-path-steps">{path.items.map((item,index)=><li key={item.stationId}>
        <button type="button" data-path-station={item.stationId} onClick={event=>onStation(item.stationId,event.currentTarget)}>
          <span className="neural-path-kind">{String(index+1).padStart(2,'0')} / {evidenceKinds[item.kind]}</span>
          <strong>{stations.get(item.stationId).label}<span aria-hidden="true"> ↗</span></strong>
          <span className="neural-path-note">{item.note}</span>
        </button>
      </li>)}</ol>
    </aside>}
  </>;
}
