import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
const require = createRequire(import.meta.url);
const content = require('../portfolio-content.js');
const base = process.env.PAGES_BASE || '/Fady-Fawzy/';
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { render } = await server.ssrLoadModule('/src/entry-server.jsx');
  const file = new URL('../dist/index.html', import.meta.url);
  const html = await fs.readFile(file, 'utf8');
  if (!html.includes('<!--app-html-->')) throw new Error('Static render marker missing');
  await fs.writeFile(file, html.replace('<!--app-html-->', render(content, base)));
  await fs.writeFile(new URL('../dist/.nojekyll', import.meta.url), '');
  console.log('Rendered React content to static HTML for GitHub Pages; base ' + base);
} finally { await server.close(); }
