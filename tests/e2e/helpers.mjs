import { readFileSync } from 'node:fs';

// Pull the question data straight from the app so tests always match it.
const html = readFileSync(new URL('../../public/index.html', import.meta.url), 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const grab = (re) => (0, eval)('(' + js.match(re)[1] + ')');
export const BANK = grab(/const BANK=(\[[\s\S]*?\n\]);/);
export const BUILD = grab(/const BUILD=(\[[\s\S]*?\n\]);/);
export const SIG = grab(/const SIG=(\{[\s\S]*?\});/);
export const TN = grab(/const TN=(\{[\s\S]*?\});/);

// Fake speech engines so Listen and Say it can run headless.
export const speechMock = () => {
  window.__spoken = [];
  window.__say = '';
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speak: (u) => window.__spoken.push(u.text), cancel() {}, getVoices: () => [] } });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  function SR() {
    const r = this;
    r.start = () => setTimeout(() => { r.onresult && r.onresult({ results: [[{ transcript: window.__say }]] }); r.onend && r.onend(); }, 30);
    r.stop = () => {}; r.abort = () => {};
  }
  for (const n of ['SpeechRecognition', 'webkitSpeechRecognition']) Object.defineProperty(window, n, { configurable: true, value: SR });
};

const norm = (t) => t.replace(/\s+/g, ' ').trim();
export function findBank(text) {
  const t = norm(text);
  return BANK.find(([s]) => { const [a, b] = s.split('___').map(norm); return t.startsWith(a) && t.endsWith(b) && t.length >= a.length + b.length; });
}

// Start a fresh app: empty storage, optional saved state.
export async function fresh(page, state) {
  await page.addInitScript(speechMock);
  await page.goto('/');
  await page.evaluate((s) => { localStorage.clear(); if (s) localStorage.setItem('tensetime.v1', JSON.stringify(s)); }, state || null);
  await page.reload();
}

export async function openMode(page, mode) {
  await page.click(`[data-m=${mode}]`);
  if (await page.locator('.howto').count()) await page.click('[data-act=go]');
}

// Answer the current question correctly (multiple choice, listen, or builder).
export async function answerRight(page) {
  if (await page.locator('[data-act=place]').count()) {
    const chips = await page.locator('[data-act=place]').allInnerTexts();
    const item = BUILD.find(([s, , x]) => [...s.split(' '), x].sort().join('|') === [...chips].sort().join('|'));
    if (!item) throw new Error('No builder item for ' + chips.join(' '));
    const used = new Set();
    for (const w of item[0].split(' ')) {
      const i = chips.findIndex((c, k) => c === w && !used.has(k)); used.add(i);
      await page.click(`[data-act=place][data-c="${i}"]`);
    }
    await page.click('[data-act=check]');
    return;
  }
  let item;
  if (await page.locator('.aud').count()) {
    const spoken = await page.evaluate(() => window.__spoken.at(-1));
    item = BANK.find(([s, a]) => s.replace('___', a).replace(/\b[AB]: /g, '') === spoken);
  } else {
    item = findBank(await page.innerText('#sent'));
  }
  if (!item) throw new Error('No bank item for current question');
  const opts = await page.locator('[data-act=ans] span').allInnerTexts();
  const want = opts.includes(item[1]) ? item[1] : TN[item[3]];
  await page.click(`[data-act=ans][data-i="${opts.indexOf(want)}"]`);
}

export async function answerWrong(page) {
  const item = findBank(await page.innerText('#sent'));
  const opts = await page.locator('[data-act=ans] span').allInnerTexts();
  const right = opts.includes(item[1]) ? item[1] : TN[item[3]];
  await page.click(`[data-act=ans][data-i="${opts.findIndex((o) => o !== right)}"]`);
}

export const questionCount = async (page) => Number((await page.innerText('.meta')).match(/(\d+)\s*(?:of|\/)\s*(\d+)/)[2]);
