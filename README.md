# Tense time

English tense practice for the workday, with Hugo and Dex. Static PWA, no build step.

Modes: Daily practice, Mistakes review, Quick quiz, Smart practice (weighted toward weak tenses), Tense detective, Listen and choose (text-to-speech), Signal match, Speaking (Say it, Fill and say, Shadowing, Answer the question, Status update), Fix it, Sentence builder, Time attack.

Speaking drills need a browser with speech recognition (Chrome on Android or desktop, Safari on iOS) and microphone access over HTTPS.

## Layout

- `public/` — the app (served as the site root), no build step
  - `index.html` — page shell
  - `css/app.css` — all styles
  - `js/data.js` — questions, sentence-builder items, signal words, cheat sheet, game modes
  - `js/speech.js` — speaking drills: questions, status scenarios, text matching and checking (no DOM)
  - `js/app.js` — screens, games, storage, sync, mic test
  - `privacy.html` — privacy page (also the privacy policy URL for the Google sign-in consent screen)
  - `vendor/` — bundled Firebase SDK and double-metaphone
- `scripts/check.mjs` — validates the question data and PWA files
- `.github/workflows/ci.yml` — on every push and pull request: runs the check, then Lighthouse
- `lighthouserc.json` — Lighthouse thresholds (accessibility and best practices fail the build; performance and SEO warn)

## Deploy on Cloudflare Pages (Git integration)

1. Push this repo to GitHub.
2. Cloudflare dashboard → Workers & Pages → Create application → Pages → Connect to Git → pick this repo.
3. Build settings: framework preset **None**, build command **empty**, build output directory **`public`**.
4. Save and deploy. Every push to `main` deploys to production; other branches get preview URLs.

## How speaking is checked

All free and in the browser: the Web Speech API turns speech into text (up to 3 alternatives), then the app checks the text.

- Text is normalised first: contractions expanded (we've → we have), digits to words, hyphens to spaces
- Words are matched in order (LCS). The tense words must match exactly and no helper verb (have, had, will...) may be slipped in before them; other words may be phonetically close (double-metaphone), shown in yellow
- Low recognizer confidence gives a "not sure, try again" message instead of a fail
- Where the browser supports phrase hints (contextual biasing), all answer options are hinted with equal weight, so the recognizer isn't nudged toward the right one
- Answer the question and Status update check tense patterns; answers must be full sentences

## Tests

- `node scripts/check.mjs` — question data, PWA files and sync merge rules
- `node scripts/speech-check.cjs` — speech checker: realistic transcripts, and every wrong option in the bank must fail
- `npm ci && npx playwright install chromium && npm run test:e2e` — end-to-end: plays every mode with correct answers, daily stamp, Mistakes, Say it (with a fake microphone), EN/TH switch and History
- Lighthouse runs in CI with score thresholds

## Updating the app

Edit files in `public/` (new questions go in `js/data.js`), bump `CACHE` in `public/sw.js` (for example `tensetime-v3`) so installed copies refresh, run `node scripts/check.mjs`, then push. The Lighthouse report is attached to each CI run as an artifact.

## Google sign-in (Firebase)

Sign-in is optional. Without it, progress stays in the browser. With it, streak, scores, Mistakes and history sync to the user's Google account.

One-time setup:

1. [Firebase console](https://console.firebase.google.com) → **Add project** (Google Analytics not needed).
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**. Pick a support email and save.
3. **Authentication → Settings → Authorized domains → Add domain**: `pre-practice.pages.dev` (and any custom domain).
4. **Build → Firestore Database → Create database** → production mode → region `asia-southeast1` (Singapore).
5. **Firestore → Rules**: paste the contents of `firestore.rules` and publish.
6. **Project settings → Your apps → Web (</>)** → register an app → copy the `firebaseConfig` object into `public/firebase-config.js`:

   ```js
   window.FIREBASE_CONFIG = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };
   ```

   These values identify the project; they are not secrets. Access is controlled by `firestore.rules` and the authorized domains list.

Data model: one document per user at `users/{uid}` with `state` (the same object the app keeps in localStorage) and `updatedAt`.

The Firebase SDK is bundled into `public/vendor/firebase.js` so it works offline and needs no CDN. To update it: `npm install && npm run build:vendor`.
