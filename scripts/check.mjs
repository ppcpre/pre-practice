// CI check: validates app files and question data. Run: node scripts/check.mjs
import { readFileSync, existsSync } from 'node:fs';
const fail = [];
const html = readFileSync('public/index.html', 'utf8');
const js = html.split('<script>')[1]?.split('</script>')[0] ?? '';
try { new Function(js); } catch (e) { fail.push('Script syntax error: ' + e.message); }
const grab = name => { const m = js.match(new RegExp('const ' + name + '=(\\[[\\s\\S]*?\\n\\]);')); return m ? (0, eval)(m[1]) : null; };
const TENSES = ['ps', 'pc', 'pa', 'pp', 'ppc', 'wi', 'gt'];
const BANK = grab('BANK'), BUILD = grab('BUILD');
if (!BANK) fail.push('BANK not found'); else BANK.forEach((b, i) => {
  const [s, a, w, t, sig] = b, id = `BANK[${i}] "${s}"`;
  if ((s.match(/___/g) || []).length !== 1) fail.push(id + ': needs exactly one ___');
  if (!Array.isArray(w) || w.length !== 3) fail.push(id + ': needs 3 wrong options');
  else if (w.includes(a) || new Set(w).size !== 3) fail.push(id + ': duplicate options');
  if (!TENSES.includes(t)) fail.push(id + ': unknown tense ' + t);
  if (sig && !s.includes(sig)) fail.push(id + ': signal "' + sig + '" not in sentence');
});
if (!BUILD) fail.push('BUILD not found'); else BUILD.forEach((b, i) => {
  const [s, p, x, t] = b, id = `BUILD[${i}] "${s}"`;
  if (!['.', '?'].includes(p)) fail.push(id + ': punctuation must be . or ?');
  if (!TENSES.includes(t)) fail.push(id + ': unknown tense ' + t);
  if (s.split(' ').includes(x)) fail.push(id + ': distractor appears in sentence');
});
const TOPICS = ['meet', 'mail', 'ops', 'pres'];
const T0 = (js.match(/const T0='([^']+)'/) || [])[1]?.split(' ') || [];
const T1 = (js.match(/const T1='([^']+)'/) || [])[1]?.split(' ') || [];
if (BANK && BUILD) {
  const bt = BANK.map((b, i) => b[6] || T0[i]), ut = BUILD.map((b, i) => b[4] || T1[i]);
  bt.forEach((t, i) => { if (!TOPICS.includes(t)) fail.push(`BANK[${i}]: unknown topic ${t}`); });
  ut.forEach((t, i) => { if (!TOPICS.includes(t)) fail.push(`BUILD[${i}]: unknown topic ${t}`); });
  for (const t of TOPICS) {
    const nb = bt.filter(x => x === t).length, nu = ut.filter(x => x === t).length;
    if (nb < 10) fail.push(`topic ${t} has only ${nb} fill-in questions (need 10)`);
    if (nu < 8) fail.push(`topic ${t} has only ${nu} builder sentences (need 8)`);
  }
  const seen = new Set();
  BANK.forEach((b, i) => { if (seen.has(b[0])) fail.push(`BANK[${i}]: duplicate sentence`); seen.add(b[0]); });
  const seenU = new Set();
  BUILD.forEach((b, i) => { if (seenU.has(b[0])) fail.push(`BUILD[${i}]: duplicate sentence`); seenU.add(b[0]); });
}
let mf = null;
try { mf = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')); } catch (e) { fail.push('manifest.webmanifest is not valid JSON'); }
if (mf) {
  for (const k of ['name', 'short_name', 'start_url', 'display']) if (!mf[k]) fail.push('manifest missing ' + k);
  if (!['standalone', 'fullscreen', 'minimal-ui'].includes(mf.display)) fail.push('manifest display must be standalone, fullscreen or minimal-ui');
  for (const size of ['192x192', '512x512']) {
    const icon = (mf.icons || []).find(i => i.sizes === size && i.type === 'image/png');
    if (!icon) fail.push('manifest needs a ' + size + ' PNG icon');
    else if (!existsSync('public/' + icon.src)) fail.push('icon file missing: ' + icon.src);
  }
}
if (!html.includes('rel="manifest"')) fail.push('index.html does not link the manifest');
if (!/serviceWorker[\s\S]{0,80}register\(/.test(html)) fail.push('index.html does not register the service worker');
const sw = readFileSync('public/sw.js', 'utf8');
for (const f of (sw.match(/'\.\/[^']+'/g) || []).map(x => x.slice(3, -1)).filter(Boolean))
  if (!existsSync('public/' + f)) fail.push('sw.js caches missing file: ' + f);
// Sync merge rules (local progress + Google account progress)
const msrc = js.match(/function merge\(a,b\)\{[\s\S]*?return o\}/);
if (!msrc) fail.push('merge() not found'); else {
  const merge = (0, eval)('(' + msrc[0] + ')');
  const L = { best: { quick: 7, match: 12 }, plays: { quick: 3 }, answered: 30, daily: { a: 200, b: 500 }, mistakes: { x: 1 }, tense: { pa: { c: 3, n: 5 } }, history: [{ id: '1', at: 1 }, { id: '3', at: 3 }] };
  const Rm = { best: { quick: 9, match: 9 }, plays: { quick: 5 }, answered: 50, daily: { b: 400, c: 100 }, mistakes: { x: 0, y: 1 }, tense: { pa: { c: 8, n: 10 } }, history: [{ id: '2', at: 2 }, { id: '3', at: 3 }] };
  const m = merge(L, Rm);
  const t = (c, msg) => { if (!c) fail.push('merge: ' + msg); };
  t(m.best.quick === 9 && m.best.match === 9, 'best scores');
  t(m.plays.quick === 5 && m.answered === 50, 'counters');
  t(Object.keys(m.daily).length === 3 && m.daily.b === 400, 'daily stamps');
  t(m.mistakes.x === 0 && m.mistakes.y === 1, 'mistakes');
  t(m.tense.pa.n === 10, 'tense stats');
  t(m.history.map(h => h.id).join() === '3,2,1', 'history order and de-duplication');
  t(JSON.stringify(merge(m, m)) === JSON.stringify(m), 'idempotent');
}
if (fail.length) { console.error('Checks failed:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log(`All checks passed: ${BANK.length} fill-in questions, ${BUILD.length} builder sentences.`);
