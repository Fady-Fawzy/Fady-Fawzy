// Reproducible static assets; source originals remain in their established locations.
const fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '..'), output = path.join(root, 'public');
fs.mkdirSync(output, { recursive: true });
for (const name of ['avatar.jpg','logo.png','apple-touch-icon.png','favicon.svg','Fady_Fawzy_CV_2026.pdf','DEBI.jpg','FreeCodeCamp.jpg','ML.jpg','Python.jpg','portfolio-content.js','theme-init.js','firebase-config.js','admin.js','admin.css']) {
  fs.copyFileSync(path.join(root, name), path.join(output, name));
}
// Separate the admin's static CSS from Vite's source CSS module URLs.
const adminAssets = path.join(output, 'admin-assets'); fs.mkdirSync(adminAssets, { recursive: true });
for (const name of ['styles.css','app.css']) {
  fs.copyFileSync(path.join(root,name),path.join(adminAssets,name));
  const obsoleteCopy = path.join(output,name);
  if (fs.existsSync(obsoleteCopy)) fs.unlinkSync(obsoleteCopy); // only our generated copy
}
const adminHTML = fs.readFileSync(path.join(root,'portal_fady_9x2k.html'),'utf8').replace('href="styles.css"','href="admin-assets/styles.css"').replace('href="app.css"','href="admin-assets/app.css"');
fs.writeFileSync(path.join(output,'portal_fady_9x2k.html'),adminHTML);
fs.cpSync(path.join(root, 'assets'), path.join(output, 'assets'), { recursive: true });
console.log('Prepared original assets, shared content and independent admin portal.');
