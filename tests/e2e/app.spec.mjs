import { test, expect } from '@playwright/test';
import { fresh, openMode, answerRight, answerWrong, questionCount, findBank, SIG, TN } from './helpers.mjs';

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
});
test.afterEach(() => expect(errors, 'page errors').toEqual([]));

const seenAll = { seen: Object.fromEntries(['daily', 'review', 'quick', 'smart', 'detective', 'listen', 'speak', 'fillsay', 'shadow', 'answer', 'status', 'match', 'fix', 'builder', 'attack'].map((m) => [m, 1])) };

test('home screen shows the time card and every game folder', async ({ page }) => {
  await fresh(page);
  await expect(page.locator('.tc .tcr')).toHaveCount(7);
  await expect(page.locator('.fold')).toHaveCount(10);
  await expect(page.locator('.fold .fart')).toHaveCount(10);
  await expect(page.locator('[data-act=daily]')).toBeVisible();
});

test('how to play appears once per mode', async ({ page }) => {
  await fresh(page);
  await page.click('[data-m=quick]');
  await expect(page.locator('.howto')).toBeVisible();
  await page.click('[data-act=go]');
  await expect(page.locator('#sent')).toBeVisible();
  await page.click('[data-act=home]');
  await page.click('[data-m=quick]');
  await expect(page.locator('.howto')).toHaveCount(0);
});

for (const mode of ['quick', 'detective', 'fix', 'smart', 'listen', 'builder']) {
  test(`${mode}: all correct answers give a full score`, async ({ page }) => {
    await fresh(page, seenAll);
    await openMode(page, mode);
    const n = await questionCount(page);
    for (let i = 0; i < n; i++) {
      await answerRight(page);
      await expect(page.locator('.why')).toBeVisible();
      await page.click('[data-act=next]');
    }
    await expect(page.locator('.score')).toHaveText(`${n}/${n}`);
  });
}

test('signal match: solving every pair finishes the board', async ({ page }) => {
  await fresh(page, seenAll);
  await openMode(page, 'match');
  const cards = page.locator('[data-act=flip]');
  const faces = [];
  // Reveal all 12 faces by flipping neighbours in pairs.
  for (let i = 0; i < 12; i += 2) {
    await cards.nth(i).click();
    await cards.nth(i + 1).click();
    faces[i] = await cards.nth(i).innerText();
    faces[i + 1] = await cards.nth(i + 1).innerText();
    await page.waitForTimeout(1050);
  }
  const tenseOf = (t) => Object.keys(TN).find((k) => TN[k] === t) || Object.keys(SIG).find((k) => SIG[k].includes(t));
  const isName = (t) => Object.values(TN).includes(t);
  for (let i = 0; i < 12; i++) {
    if (await cards.nth(i).evaluate((el) => el.classList.contains('done'))) continue;
    const j = faces.findIndex((f, k) => k !== i && tenseOf(f) === tenseOf(faces[i]) && isName(f) !== isName(faces[i]));
    await cards.nth(i).click();
    await cards.nth(j).click();
  }
  await expect(page.locator('.score')).toBeVisible();
});

test('time attack ends after three wrong answers', async ({ page }) => {
  await fresh(page, seenAll);
  await openMode(page, 'attack');
  for (let i = 0; i < 3; i++) {
    const q = findBank(await page.innerText('.card'));
    const opts = await page.locator('[data-act=tans] span').allInnerTexts();
    const right = opts.includes(q[1]) ? q[1] : TN[q[3]];
    await page.click(`[data-act=tans][data-i="${opts.findIndex((o) => o !== right)}"]`);
    await page.waitForTimeout(1000);
  }
  await expect(page.locator('.score')).toBeVisible();
});

test('daily practice stamps today and starts a streak', async ({ page }) => {
  await fresh(page, seenAll);
  await page.click('[data-act=daily]');
  for (let i = 0; i < 5; i++) { await answerRight(page); await page.click('[data-act=next]'); }
  await expect(page.locator('.score')).toHaveText('5/5');
  await page.click('[data-act=home]');
  await expect(page.locator('.tcr.today .stamp')).toBeVisible();
  await expect(page.locator('.tch')).toContainText('1 day in a row');
});

test('mistakes are saved and clear after two correct answers', async ({ page }) => {
  await fresh(page, seenAll);
  await openMode(page, 'quick');
  await answerWrong(page);
  await page.click('[data-act=home]');
  await expect(page.locator('[data-m=review] .fcount')).toHaveText('1');
  for (let round = 0; round < 2; round++) {
    await page.click('[data-m=review]');
    await answerRight(page);
    await page.click('[data-act=next]');
    await page.click('[data-act=home]');
  }
  await expect(page.locator('[data-m=review] .fcount')).toHaveCount(0);
});

test('say it: a matching transcript passes, a partial one shows red words', async ({ page }) => {
  await fresh(page, seenAll);
  await page.click('[data-m=speaking]');
  await openMode(page, 'speak');
  const text = (await page.innerText('#sent')).trim();
  await page.evaluate((t) => { window.__say = t; }, text);
  await page.click('[data-act=mic]');
  await expect(page.locator('.why .verdict')).toContainText('100%');
  await page.click('[data-act=next]');
  const words = (await page.innerText('#sent')).trim().split(' ');
  await page.evaluate((t) => { window.__say = t; }, words.slice(0, 1).join(' '));
  await page.click('[data-act=mic]');
  await expect(page.locator('.w-miss').first()).toBeVisible();
});

test('language switch translates the interface and is remembered', async ({ page }) => {
  await fresh(page);
  await page.click('[data-act=lang][data-l=th]');
  await expect(page.locator('.tch b')).toHaveText('บัตรตอกเวลา');
  await expect(page.locator('html')).toHaveAttribute('lang', 'th');
  await page.reload();
  await expect(page.locator('.tch b')).toHaveText('บัตรตอกเวลา');
  await page.click('[data-m=quick]');
  await expect(page.locator('.steps')).toContainText('คำใบ้');
  await page.click('[data-act=go]');
  await answerRight(page);
  await expect(page.locator('.why')).toContainText('ใช้');
  await page.click('[data-act=home]');
  await page.click('[data-act=lang][data-l=en]');
  await expect(page.locator('.tch b')).toHaveText('Time card');
});

test('history lists played rounds and tense accuracy', async ({ page }) => {
  await fresh(page, seenAll);
  await openMode(page, 'quick');
  for (let i = 0; i < 10; i++) { await answerRight(page); await page.click('[data-act=next]'); }
  await page.click('[data-act=home]');
  await page.click('[data-act=history]');
  await expect(page.locator('.hr')).toHaveCount(1);
  await expect(page.locator('.hr')).toContainText('10/10');
  await expect(page.locator('.tb')).toHaveCount(7);
});

test('cleared mistakes come back for spaced review', async ({ page }) => {
  const q = (await import('./helpers.mjs')).BANK[0];
  const key = 'b:' + q[0];
  await fresh(page, { ...seenAll, spaced: { [key]: { due: Date.now() - 1000, step: 1 } } });
  await expect(page.locator('[data-m=review] .fcount')).toHaveText('1');
  await page.click('[data-m=review]');
  await answerRight(page);
  await page.click('[data-act=next]');
  await page.click('[data-act=home]');
  await expect(page.locator('[data-m=review] .fcount')).toHaveCount(0);
  const sp = await page.evaluate((k) => JSON.parse(localStorage.getItem('tensetime.v1')).spaced[k], key);
  expect(sp.step).toBe(2);
  expect(sp.due).toBeGreaterThan(Date.now() + 6 * 864e5);
});

test('share result creates a PNG card', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = async (d) => { window.__shared = { type: d.files[0].type, size: d.files[0].size, text: d.text }; };
  });
  await fresh(page, seenAll);
  await openMode(page, 'quick');
  for (let i = 0; i < 10; i++) { await answerRight(page); await page.click('[data-act=next]'); }
  await page.click('[data-act=share]');
  await expect.poll(() => page.evaluate(() => window.__shared && window.__shared.size)).toBeGreaterThan(20000);
  const shared = await page.evaluate(() => window.__shared);
  expect(shared.type).toBe('image/png');
  expect(shared.text).toContain('10/10');
});

test('works offline after the first visit', async ({ page, context }) => {
  await fresh(page, seenAll);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.tc')).toBeVisible();
  await openMode(page, 'quick');
  await answerRight(page);
  await expect(page.locator('.why')).toBeVisible();
  await context.setOffline(false);
});

test('answer feedback is clearly green for right and red for wrong', async ({ page }) => {
  await fresh(page, seenAll);
  await openMode(page, 'quick');
  await answerRight(page);
  await expect(page.locator('.verdict.is-ok')).toBeVisible();
  await expect(page.locator('.op.ok b')).toHaveText('✓');
  await expect(page.locator('.why.is-ok')).toBeVisible();
  await expect(page.locator('.op.ok')).toHaveCSS('background-color', 'rgb(226, 245, 233)');
  await page.click('[data-act=next]');
  await answerWrong(page);
  await expect(page.locator('.verdict.is-no')).toBeVisible();
  await expect(page.locator('.op.no b')).toHaveText('✗');
  await expect(page.locator('.op.ok b')).toHaveText('✓');
  await expect(page.locator('.why.is-no')).toBeVisible();
  await expect(page.locator('.why')).not.toHaveCSS('text-decoration-line', 'line-through');
});

const say = (page, t) => page.evaluate((x) => { window.__say = x; }, t);

test('speaking hub lists five drills', async ({ page }) => {
  await fresh(page, seenAll);
  await page.click('[data-m=speaking]');
  await expect(page.locator('.hubc')).toHaveCount(5);
  await expect(page.locator('.hubc .fart')).toHaveCount(5);
});

test('fill and say: right verb passes, wrong verb fails', async ({ page }) => {
  await fresh(page, seenAll);
  await page.click('[data-m=speaking]');
  await openMode(page, 'fillsay');
  const item = findBank(await page.innerText('#sent'));
  const wrongSentence = item[0].replace('___', item[2][0]).replace(/^[AB]: /, '');
  await say(page, wrongSentence);
  await page.click('[data-act=mic]');
  await expect(page.locator('.why.is-no')).toContainText(item[1]);
  await say(page, item[0].replace('___', item[1]).replace(/^[AB]: /, ''));
  await page.click('[data-act=mic]');
  await expect(page.locator('.why.is-ok')).toBeVisible();
});

test('shadowing: repeating what was played passes', async ({ page }) => {
  await fresh(page, seenAll);
  await page.click('[data-m=speaking]');
  await openMode(page, 'shadow');
  await expect(page.locator('.aud')).toBeVisible();
  const heard = await page.evaluate(() => window.__spoken.at(-1));
  expect(heard.length).toBeGreaterThan(10);
  await say(page, heard);
  await page.click('[data-act=mic]');
  await expect(page.locator('.why.is-ok')).toContainText('100%');
});

test('answer the question: wrong tense fails, example answer passes', async ({ page }) => {
  await fresh(page, seenAll);
  await page.click('[data-m=speaking]');
  await openMode(page, 'answer');
  await say(page, 'hello there');
  await page.click('[data-act=mic]');
  await expect(page.locator('.why.is-no')).toBeVisible();
  const example = (await page.innerText('.why .ex2')).replace(/^Example:\s*/, '');
  await say(page, example);
  await page.click('[data-act=mic]');
  await expect(page.locator('.why.is-ok')).toBeVisible();
});

test('status update: needs done, doing and next', async ({ page }) => {
  await fresh(page, seenAll);
  await page.click('[data-m=speaking]');
  await openMode(page, 'status');
  await say(page, 'We have finished the design.');
  await page.click('[data-act=mic]');
  await expect(page.locator('.ckl .okk')).toHaveCount(1);
  await expect(page.locator('.ckl .nok')).toHaveCount(2);
  const example = (await page.innerText('.why .ex2')).replace(/^Example:\s*/, '');
  await say(page, example);
  await page.click('[data-act=mic]');
  await expect(page.locator('.ckl .okk')).toHaveCount(3);
  await expect(page.locator('.why.is-ok')).toBeVisible();
});

test('mic test shows capabilities and what the browser heard', async ({ page }) => {
  await fresh(page, seenAll);
  await page.click('[data-m=speaking]');
  await page.click('[data-act=mictest]');
  await expect(page.locator('.mtr')).toHaveCount(7);
  await page.evaluate(() => { window.__say = 'we deployed the fix yesterday'; });
  await page.click('[data-act=mtgo]');
  await expect(page.locator('.mtf b')).toHaveText('we deployed the fix yesterday');
  await page.click('[data-act=mtcopy]');
  await expect(page.locator('#mtcopied')).not.toBeEmpty();
});

test('privacy page is linked and loads', async ({ page }) => {
  await fresh(page);
  await page.click('a[href="privacy.html"]');
  await expect(page.locator('h1')).toHaveText('Privacy');
  await expect(page.locator('body')).toContainText('does not record or keep your voice');
});

test('Firebase SDK is not downloaded until it can be needed', async ({ page }) => {
  const fetched = [];
  page.on('request', (r) => { if (r.url().includes('vendor/firebase.js')) fetched.push(Date.now()); });
  await fresh(page);
  await page.waitForTimeout(3000);
  expect(fetched, 'no config: never loaded').toHaveLength(0);
});

test.describe('with Firebase configured', () => {
  // Requests made by the service worker can't be intercepted, so keep it out of these tests.
  test.use({ serviceWorkers: 'block' });
test('the SDK loads after the page is idle and sign-in appears at once', async ({ page }) => {
  await page.route('**/firebase-config.js', (r) => r.fulfill({ contentType: 'application/javascript', body: 'window.FIREBASE_CONFIG={apiKey:"k",authDomain:"demo.firebaseapp.com",projectId:"demo",appId:"1"};' }));
  let loadedAt = 0;
  page.on('request', (r) => { if (r.url().includes('vendor/firebase.js')) loadedAt = Date.now(); });
  await fresh(page);
  const shownAt = Date.now();
  await expect(page.locator('[data-act=signin]')).toBeVisible();
  await expect.poll(() => loadedAt, { timeout: 8000 }).toBeGreaterThan(0);
  expect(loadedAt).toBeGreaterThanOrEqual(shownAt - 50);
});
});
