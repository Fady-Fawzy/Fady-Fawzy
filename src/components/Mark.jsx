// The FF logo as circuit traces: every line is routed from one pad to another.
export const traces = [
  'M508 308H292V716H372',
  'M372 716V534H453L490 490',
  'M490 490H368L332 526V672',
  'M372 490V388H490V454',
  'M467 349H332V464',
  'M490 388L560 308H732V388H574V490H702',
  'M702 490L664 534H545L532 547V672',
  'M687 349H570L532 387V500L490 542V716H574',
  'M574 716V560',
];
export const pads = [[508,308],[467,349],[332,464],[490,490],[332,672],[372,716],[687,349],[702,490],[532,672],[574,716]];
export default function Mark({ id, className }) {
  const tint = 'url(#' + id + '-tint)';
  return <svg className={'mark ' + className} viewBox="268 284 488 456" fill="none" aria-hidden="true">
    <defs><linearGradient id={id + '-tint'} gradientUnits="userSpaceOnUse" x1="292" y1="716" x2="732" y2="308"><stop stopColor="#e4b791"/><stop offset=".55" stopColor="#b4f2d8"/></linearGradient></defs>
    {traces.map((d, i) => <path key={d} d={d} pathLength="1" stroke={tint} style={{ '--i': i }}/>)}
    {pads.map(([x, y], i) => <circle key={x + ',' + y} cx={x} cy={y} r="13" stroke={tint} style={{ '--i': i }}/>)}
  </svg>;
}
