let database = null, initialization = null;
export async function timed(promise, milliseconds = 8000) {
  let timer;
  try { return await Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Timed out')), milliseconds); })]); }
  finally { clearTimeout(timer); }
}
function loadScript(src) {
  return timed(new Promise((resolve, reject) => {
    const script = document.createElement('script'); script.src = src; script.async = true;
    script.onload = resolve; script.onerror = reject; document.head.append(script);
  }), 6000);
}
export function getDatabase() {
  if (database) return Promise.resolve(database);
  if (initialization) return initialization;
  initialization = (async () => {
    const config = typeof firebaseConfig === 'undefined' ? null : firebaseConfig;
    if (!config?.apiKey || config.apiKey.startsWith('PLACEHOLDER')) return null;
    try {
      if (!window.firebase) await loadScript('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
      if (!window.firebase.firestore) await loadScript('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore-compat.js');
      if (!window.firebase.apps.length) window.firebase.initializeApp(config);
      database = window.firebase.firestore(); return database;
    } catch { return null; }
  })().finally(() => { initialization = null; });
  return initialization;
}
export async function readPortfolio(content, previous) {
  const db = await getDatabase(); if (!db) return previous;
  const results = await Promise.allSettled([
    timed(db.collection('stats').doc('summary').get()),
    timed(db.collection('projects').get()), timed(db.collection('skills').get())
  ]);
  return {
    academic: results[0].status === 'fulfilled' && results[0].value.exists ? content.mergeAcademic(results[0].value.data()) : previous.academic,
    projects: results[1].status === 'fulfilled' ? content.mergeProjects(results[1].value.docs.map(doc => ({ ...doc.data(), id: doc.id }))) : previous.projects,
    skills: results[2].status === 'fulfilled' ? content.mergeSkills(results[2].value.docs.map(doc => doc.data())) : previous.skills
  };
}
export async function sendContact(form) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, signal: controller.signal });
    if (!response.ok) throw new Error('Message rejected');
  } finally { clearTimeout(timer); }
}
function storeLocal(email) {
  try {
    const stored = JSON.parse(localStorage.getItem('subscribers') || '[]');
    const list = Array.isArray(stored) ? stored.filter(item => typeof item === 'string') : [];
    if (!list.includes(email)) list.push(email);
    localStorage.setItem('subscribers', JSON.stringify(list)); return true;
  } catch { return false; }
}
export async function subscribe(form, email) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 12000);
  try {
    const persistence = getDatabase().then(db => db ? timed(db.collection('subscribers').add({ email, timestamp: window.firebase.firestore.FieldValue.serverTimestamp() })).then(() => true, () => false) : false);
    const transport = fetch(form.action, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ email }), signal: controller.signal }).then(response => response.ok || response.type === 'opaque', () => false);
    const [saved, sent] = await Promise.all([persistence, transport]);
    if (saved) return { message: 'Subscription saved.', confirmed: true };
    if (sent) return { message: 'Request sent; delivery could not be confirmed.' };
    return { message: storeLocal(email) ? 'Saved on this device only. No subscription was confirmed; retry when connected.' : 'Subscription wasn’t saved. Please try again when connected.', error: true };
  } finally { clearTimeout(timer); }
}
