// Speech checker tests: loads the checking code straight from public/index.html.
// Run: node scripts/speech-check.cjs
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
global.window = {};
require(path.join(root, 'public/vendor/phonetic.js'));
const js = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8').split('<script>')[1].split('</script>')[0];
const pick = (a, b) => { const i = js.indexOf(a), j = js.indexOf(b, i); if (i < 0 || j < 0) throw new Error('missing ' + a); return js.slice(i, j); };
const grab = (n) => 'const ' + n + '=' + js.match(new RegExp('const ' + n + '=(.*?);\\n'))[1] + ';';
const src = ['PPV', 'RE_DONE', 'RE_DOING', 'RE_NEXT', 'RE_WILL', 'RE_GT', 'RE_PAST', 'NO_PERF'].map(grab).join('\n') +
  "\nconst normA=t=>' '+t.toLowerCase().replace(/[’]/g,\"'\").replace(/[^a-z0-9' ]+/g,' ').replace(/\\s+/g,' ').trim()+' ';\n" +
  pick('/* ---------- speaking: matching ---------- */', '/* ---------- speaking: screen ---------- */') +
  '\nreturn {evalSpeech};';
const { evalSpeech } = new Function(src)();
const BANK = (0, eval)(js.match(/const BANK=(\[[\s\S]*?\n\]);/)[1]);
const fail = [];
const mk = (s, a, w, type) => ({ type, src: [s, a, w, 'pa', ''], text: s.replace('___', a).replace(/^[AB]: /, '') });
const D = ['We ___ the fix yesterday.', 'deployed', ['have deployed', 'deploy', 'are deploying']];
const cases = [
  [mk(...D, 'say'), 'we deployed the fix yesterday', true, 'exact read'],
  [mk(...D, 'say'), 'we deploy the fix yesterday', false, 'wrong verb form while reading'],
  [mk(...D, 'say'), 'we deployed the ficks yesterday', true, 'misheard non-verb word is close'],
  [mk('We ___ to Cloud Run three months ago.', 'migrated', ['x', 'y', 'z'], 'say'), 'we migrated to cloud run 3 months ago', true, 'digits from recognizer'],
  [mk('I ___ the client on Friday. We booked it last week.', 'am meeting', ['x', 'y', 'z'], 'say'), "i'm meeting the client on friday we booked it last week", true, 'contraction vs full form'],
  [mk(...D, 'fillsay'), 'we have deployed the fix yesterday', false, 'have slipped in'],
  [mk(...D, 'fillsay'), 'we had deployed the fix yesterday', false, 'had slipped in'],
  [mk(...D, 'fillsay'), 'he deployed the fix yesterday', true, 'neighbour word misheard'],
  [mk('Have you ___ the report yet?', 'sent', ['send', 'sending', 'sends'], 'fillsay'), 'have you sent the report yet', true, 'auxiliary that belongs to the sentence'],
  [mk("The vendor ___ us a new price yet.", "hasn't given", ["doesn't give", "isn't giving", "won't give"], 'fillsay'), 'the vendor has not given us a new price yet', true, 'expanded negative'],
  [mk('So far, we ___ three critical bugs.', 'have found', ['find', 'are finding', 'will find'], 'fillsay'), "so far we've found 3 critical bugs", true, 'contraction and digit'],
  [{ type: 'answer', q: '?', re: [/x/], m: '' }, 'yes', false, 'one-word answer'],
];
for (const [q, h, exp, label] of cases) if (evalSpeech(q, [h], 0.9).pass !== exp) fail.push('case: ' + label);
if (!evalSpeech(mk(...D, 'say'), ['blah'], 0.3).unsure) fail.push('case: low confidence not flagged');
let n = 0;
for (const b of BANK.filter((b) => !/[0-9]|a\.m\.|p\.m\.|B: /.test(b[0]))) {
  const say = (o) => b[0].replace('___', o).replace(/^[AB]: /, '').toLowerCase().replace(/[.,!?]/g, '');
  for (const type of ['fillsay', 'say']) {
    const q = { type, src: b, text: b[0].replace('___', b[1]).replace(/^[AB]: /, '') };
    if (!evalSpeech(q, [say(b[1])], 0.9).pass) fail.push(type + ': right sentence fails: ' + say(b[1]));
    for (const o of b[2]) { n++; if (evalSpeech(q, [say(o)], 0.9).pass) fail.push(type + ': wrong option passes: ' + say(o)); }
  }
}
if (fail.length) { console.error('Speech checks failed:\n- ' + fail.join('\n- ')); process.exit(1); }
console.log(`Speech checks passed: ${cases.length + 1} cases, ${n} wrong-option checks.`);
