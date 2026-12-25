// Serves the built site and runs every browser suite against it.
// 3D suites drawn on the CPU wait for the others, so heavy rendering never slows a timed check.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import gl from '../tests/support/webgl.cjs';

const only = process.argv.slice(2);
const pick = names => only.length ? names.filter(name => only.includes(name) || only.includes(name.split(':')[0])) : names;
const pools = [
  { size: 4, names: pick(['responsive-refinement:public', 'responsive-refinement:admin', 'browser-checks', 'accessibility-checks', 'workbench-checks', 'integration-checks', 'react-migration', 'refinement-checks']) },
  { size: 2, names: pick(['interaction', 'neural-paths', 'neural-text', 'neural-studio', 'neural-browser']) },
];
if (!fs.existsSync('dist/index.html')) throw new Error('Run npm run build first.');
fs.mkdirSync('.qa/logs', { recursive: true });

// A separate process with its own open stdin: Vite stops its server, and its process, when stdin ends.
const port = '5507', url = `http://127.0.0.1:${port}${(process.env.PAGES_BASE || '/Fady-Fawzy/').replace(/\/$/, '')}`;
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', port, '--strictPort'], { stdio: ['pipe', 'ignore', 'inherit'] });
const env = { ...process.env, CHECK_STATIC: '1', PORTFOLIO_URL: url };
const failed = [], expected = pools.flatMap(pool => pool.names);
let finished = 0;
async function ready() {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error('The preview server stopped. Is port ' + port + ' already in use?');
    if (await fetch(url + '/').then(response => response.ok, () => false)) return;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error('The preview server did not start.');
}
const logFile = name => `.qa/logs/${name.replace(':', '-')}.log`;
function run(name) {
  return new Promise(resolve => {
    const [suite, surface] = name.split(':');
    const started = Date.now(), log = fs.createWriteStream(logFile(name));
    const child = spawn(process.execPath, [`tests/${suite}.cjs`], { env: { ...env, ...(surface && { SURFACE: surface }) } });
    child.stdout.pipe(log); child.stderr.pipe(log);
    child.on('close', code => {
      finished++;
      if (code !== 0) failed.push(name);
      console.log(`${code === 0 ? 'PASS' : 'FAIL'} ${name} (${Math.round((Date.now() - started) / 1000)}s)`);
      resolve();
    });
  });
}
async function drain({ size, names }) {
  const queue = [...names];
  await Promise.all(Array.from({ length: size }, async () => { while (queue.length) await run(queue.shift()); }));
}
try { await ready(); if (gl.webgl === gl.software) { for (const pool of pools) await drain(pool); } else await Promise.all(pools.map(drain)); } finally { server.kill(); }
for (const name of failed) console.log(`\n--- ${name}\n${fs.readFileSync(logFile(name), 'utf8')}`);
console.log(`\n${finished - failed.length} of ${expected.length} suites passed.`);
process.exit(failed.length || finished !== expected.length || !expected.length ? 1 : 0);
