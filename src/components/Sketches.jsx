import { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../PortfolioContext';

// Small diagrams the visitor can run. They illustrate how each project is put together; none of
// them calls a real model or service.
const flows = {
  flowchart: { action: 'Run the other branch', runs: ['if { }', 'else { }'].map(out => ['start', 'condition?', out]) },
  waste: { action: 'Show another category', note: 'One of ten categories', runs: ['glass', 'paper', 'battery', 'metal', 'plastic', 'cardboard', 'clothes', 'shoes', 'biological', 'trash'].map(out => ['photo', 'ResNet18', out]) },
  inventory: { action: 'Ask something else', runs: [['in stock?', 'check_stock', 'quantity'], ['which parts?', 'list_by_category', 'part list'], ['running low?', 'flag_shortage', 'logged']] },
};
// Runs a sketch once when it first comes into view, so it is clear that it moves.
function useFirstView(run) {
  const ref = useRef(null), latest = useRef(run); latest.current = run;
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { observer.disconnect(); latest.current(); } }, { threshold: .7 });
    observer.observe(ref.current); return () => observer.disconnect();
  }, []);
  return ref;
}
function FlowSketch({ id }) {
  const { enhanced } = usePortfolio(), flow = flows[id];
  const [run, setRun] = useState(0), [step, setStep] = useState(0);
  const ref = useFirstView(() => setRun(value => value + 1));
  const next = () => { setStep(value => (value + 1) % flow.runs.length); setRun(value => value + 1); };
  const nodes = flow.runs[step];
  return <button type="button" ref={ref} className="software-art flow-art" disabled={!enhanced} aria-label={`${flow.action}. Now showing: ${nodes.join(', then ')}.`} onClick={next}>
    <span className="flow-line" key={run} data-run={run > 0}>{nodes.flatMap((name, i) => [i ? <span className="flow-wire" key={'w' + i} style={{ '--i': i }}/> : null, <span key={i} className={'flow-node' + (i === 1 ? ' flow-decision' : '')} style={{ '--i': i }}>{name}</span>])}</span>
    <span className="sketch-hint">{flow.note ? flow.note + '. ' : ''}{flow.action}</span>
  </button>;
}
const lanes = ['dine-in', 'takeaway', 'delivery'], resting = [3, 1, 2], capacity = 6;
function QueueSketch() {
  const { enhanced } = usePortfolio(), [orders, setOrders] = useState(resting);
  const add = lane => setOrders(value => value.map((count, i) => i === lane ? Math.min(capacity, count + 1) : count));
  const ref = useFirstView(() => add(1));
  // Serve the longest queue, one order at a time, until things are quiet again.
  useEffect(() => {
    const extra = orders.map((count, i) => count - resting[i]), most = Math.max(...extra);
    if (most <= 0) return;
    const timer = setTimeout(() => setOrders(value => value.map((count, i) => i === extra.indexOf(most) ? count - 1 : count)), 1100);
    return () => clearTimeout(timer);
  }, [orders]);
  return <div className="software-art queue-sketch" ref={ref}><div className="queue-art">{lanes.map((name, lane) => <button type="button" className="queue-lane" key={name} disabled={!enhanced} aria-label={`Add a ${name} order`} onClick={() => add(lane)}>
    <span className="queue-label">{name}</span>{Array.from({ length: capacity }, (_, i) => <span key={i} className="queue-slot" data-order={i < orders[lane]}/>)}
  </button>)}</div><span className="sketch-hint">Pick a lane to add an order</span></div>;
}
export function SoftwareSketch({ id }) { return id === 'restaurant' ? <QueueSketch/> : <FlowSketch id={id}/>; }
export const hasSketch = id => id === 'restaurant' || Object.hasOwn(flows, id);

const sensors = ['Heart rate / SpO₂', 'IV / pressure'];
export function RobotSketch() {
  const { enhanced } = usePortfolio(), [signal, setSignal] = useState({ sensor: 0, run: 0 });
  const send = sensor => setSignal(value => ({ sensor, run: value.run + 1 }));
  const ref = useFirstView(() => send(0));
  // Alternating names restart the CSS animation without replacing the focused button.
  const live = signal.run ? 'ab'[signal.run % 2] : undefined;
  const part = i => ({ 'data-live': live, style: { '--i': i } });
  return <figure className="robot-schematic" ref={ref}><figcaption className="utility">SYSTEM SKETCH / STM32</figcaption>
    <div className="sensor-row">{sensors.map((name, i) => <button type="button" key={name} data-live={signal.sensor === i ? live : undefined} style={{ '--i': 0 }} disabled={!enhanced} aria-label={`Send the ${name.replace(' / ', ' and ')} reading to the display`} onClick={() => send(i)}>{name}</button>)}</div>
    <div className="bus-line" {...part(1)}><span>I2C · SPI · ADC</span></div>
    <div className="mcu-block" {...part(2)}><span className="utility">REGISTER LEVEL</span><strong>STM32</strong><small>ARM Thumb-2 Assembly</small></div>
    <div className="bus-line" {...part(3)}><span>UART · PWM · interrupts</span></div>
    <div className="sensor-row"><span {...part(4)}>TFT / Bluetooth</span><span>RFID / navigation</span></div>
    <p className="handwritten">No HAL. No shortcuts.</p><p className="sketch-hint">Pick a sensor to send a reading</p></figure>;
}
