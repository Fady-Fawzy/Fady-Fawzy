// Compatibility entry point: React generates the entire static page at build time.
const { spawnSync } = require('node:child_process');
const path = require('node:path');
console.log('Static content now comes from React. Building dist/ instead of modifying source index.html.');
const result = spawnSync('npm run build', {
  cwd: path.resolve(__dirname, '..'), stdio: 'inherit', shell: true
});
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
