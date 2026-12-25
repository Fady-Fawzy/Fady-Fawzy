import { useEffect, useRef, useState } from 'react';
import Mark from './Mark';

const LAND = 700;
// The first visit in a session opens with the logo being routed like a circuit. Its pads then
// leave for the network and the mark settles into the navigation. index.html decides whether it
// plays; any click, key, scroll or touch ends it at once, and nothing underneath is ever blocked.
export default function Intro() {
  const root = useRef(null), [done, setDone] = useState(false);
  useEffect(() => {
    const page = document.documentElement, node = root.current;
    if (page.dataset.intro !== 'play') { setDone(true); return; }
    let landing = false, active = true;
    const inputs = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    const finish = () => {
      if (!active) return;
      active = false; inputs.forEach(type => removeEventListener(type, finish));
      delete page.dataset.intro; dispatchEvent(new Event('introend')); setDone(true);
    };
    const land = () => {
      if (!active || landing) return;
      landing = true;
      const mark = node.querySelector('svg'), from = mark.getBoundingClientRect();
      const home = document.querySelector('.nav-mark')?.getBoundingClientRect();
      if (!home?.width) { finish(); return; }
      page.dataset.intro = 'land';
      const cells = [...document.querySelectorAll('.neural-static-field g')].map(cell => cell.children[1].getBoundingClientRect())
        .filter(r => r.left > 0 && r.right < innerWidth && r.top > 80 && r.bottom < innerHeight);
      mark.querySelectorAll('circle').forEach((pad, i) => {
        const start = pad.getBoundingClientRect(), end = cells[Math.floor(i * cells.length / 10)];
        if (!end) return;
        const spark = document.createElement('i');
        spark.style.left = start.left + start.width / 2 + 'px'; spark.style.top = start.top + start.height / 2 + 'px';
        node.append(spark);
        const x = end.left + end.width / 2 - start.left - start.width / 2, y = end.top + end.height / 2 - start.top - start.height / 2;
        spark.animate([
          { transform: 'translate(-50%,-50%)', opacity: 1 },
          { transform: `translate(-50%,-50%) translate(${x * .45}px,${y * .45 - 46}px) scale(1.25)`, opacity: 1, offset: .5 },
          { transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(.8)`, opacity: 1, offset: .86 },
          { transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(2.6)`, opacity: 0 },
        ], { duration: LAND + 160, delay: i * 18, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' });
      });
      const scale = home.width / from.width;
      mark.animate([{ transform: 'none' }, { transform: `translate(${home.left - from.left}px,${home.top - from.top}px) scale(${scale})` }],
        { duration: LAND, easing: 'cubic-bezier(.65,0,.12,1)', fill: 'forwards' });
      setTimeout(finish, LAND + 360);
    };
    inputs.forEach(type => addEventListener(type, finish, { passive: true }));
    Promise.allSettled(node.getAnimations({ subtree: true }).filter(a => a.animationName?.startsWith('mark-')).map(a => a.finished)).then(land);
    return () => { active = false; inputs.forEach(type => removeEventListener(type, finish)); };
  }, []);
  return done ? null : <div id="intro" ref={root} aria-hidden="true"><Mark id="intro-mark" className="intro-mark"/></div>;
}
