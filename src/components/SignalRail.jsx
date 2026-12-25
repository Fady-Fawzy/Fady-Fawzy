import { useEffect, useRef, useState } from 'react';

const stops = [['hero','Start'],['projects','Projects'],['about','About'],['education','Education'],['experience','Experience'],['skills','Skills'],['credentials','Credentials'],['contact','Contact']];
const jog = i => i % 2 ? 9 : 0;
// One trace runs beside the page and fills as you read. It repeats the main navigation, so
// assistive technology and the Tab key skip it.
export default function SignalRail() {
  const root = useRef(null), [current, setCurrent] = useState(0);
  useEffect(() => {
    const sections = stops.map(([id]) => document.getElementById(id));
    let frame = 0;
    const measure = () => {
      frame = 0;
      root.current?.style.setProperty('--nav-height', document.getElementById('navbar').offsetHeight + 'px');
      const line = innerHeight * .4, tops = sections.map(node => node.getBoundingClientRect().top - line);
      let index = tops.findLastIndex(top => top <= 0); if (index < 0) index = 0;
      const next = tops[index + 1], ended = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      const progress = ended || next === undefined ? stops.length - 1 : index + Math.min(1, Math.max(0, -tops[index]) / Math.max(1, next - tops[index]));
      root.current?.style.setProperty('--progress', (progress / (stops.length - 1)).toFixed(4));
      root.current?.toggleAttribute('data-started', progress > .55);
      setCurrent(ended ? stops.length - 1 : index);
    };
    const queue = () => { frame ||= requestAnimationFrame(measure); };
    measure(); addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', queue); removeEventListener('resize', queue); };
  }, []);
  const path = stops.map((_, i) => i ? `L${5 + jog(i - 1)} ${i * 60 - 14}L${5 + jog(i)} ${i * 60 - 14 + Math.abs(jog(i) - jog(i - 1))}V${i * 60}` : 'M5 0').join('');
  return <div className="signal-rail" ref={root} aria-hidden="true">
    <svg viewBox={`0 0 19 ${(stops.length - 1) * 60}`} fill="none"><path d={path}/><path className="signal-live" d={path} pathLength="1"/></svg>
    {stops.map(([id, label], i) => <a key={id} href={'#' + id} tabIndex={-1} data-passed={i <= current} data-current={i === current} style={{ '--stop': i, '--jog': jog(i) + 'px' }}><i/><span>{label}</span></a>)}
  </div>;
}
