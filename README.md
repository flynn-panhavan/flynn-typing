# Flynn Typing

A Khmer and English typing test (Khmer NiDA layout and QWERTY) in the Soft Glass theme. Switch language with the first group in the top bar; English results are saved with `EN` in the detail, so personal bests stay separate. Plain HTML, CSS and JavaScript: no build step.

## Run
    python3 -m http.server 8000      then open http://localhost:8000
Practice works as a plain file too, but sign-in needs a web server.

## Connect Firebase (once)
1. Firebase console: create a project and add a **Web app**.
2. **Authentication > Sign-in method:** enable Email/Password and Google.
3. **Realtime Database:** create it (Build > Realtime Database), then publish `database.rules.json` under the Rules tab. Make sure the web config you paste in step 4 includes `databaseURL` (shown on the Realtime Database page; Firebase's config snippet only adds it once the database exists, so copy the snippet again if it is missing and your database is not in us-central1).
4. Open `pages/admin.html`, paste the web config, **Use in this browser**.
5. Create an account with panha.flynnman@gmail.com and verify the email (or use Google).
6. Admin > Firebase > **Download firebase-config.js**, replace `src/config/firebase-config.js`.
7. Publish (`firebase deploy` uses `firebase.json`) and add your domain under Authorized domains.

## Admin
The admin is panha.flynnman@gmail.com, with a verified email. To change it, edit
`ADMIN` in `src/modules/cloud.js` and the address in `database.rules.json` and `src/modules/rules.js` (rules.js is a copy of the rules file shown on the admin page).

## Files
    index.html, pages/       practice, progress, layout, settings, account, sign in, admin
    src/config/firebase-config.js    your Firebase web config
    src/modules/router.js             smooth page changes (swaps the page in place, no reload)
    public/, favicon.ico    app icon (tab, bookmarks, phone home screen)
    src/modules/levels.js             XP, levels, ranks, achievements, streak freeze (kept per account)
    src/modules/share.js              the share card picture (canvas, made in the browser)
    src/modules/cloud.js              sign-in state, live result sync, live site settings
    src/modules/auth|verify|account|admin.js sign in, check-your-email, profile and admin pages
    src/modules/test|data|keyboard.js the typing test
    js/vendor/               Firebase SDK 12.19.0 (compat: app, auth, database)
    database.rules.json      who may read and write what (Realtime Database)
    soft-glass/              theme kit

## Notes
- Guests keep results in the browser. On sign-in they move to the account.
- Sign-in is required by default; Admin > Site can allow guests. It hides the test in the page only; the data is protected by the rules.
- WPM = correct characters / 5 / minutes. Tab or Esc restarts from the typing box.
- Data lives in the Realtime Database: `config/app` (site settings), `users/{uid}` (profile, `bio`, `blocked`), `photos/{uid}` (profile photo, small JPEG data URL) `results/{uid}/{timestamp}` and `progress/{uid}` (XP, level counters, unlocked achievements).
- It is live: results show up on your other devices as soon as a test ends, admin site settings reach open pages at once, and a blocked user is signed out immediately.
- Moving from the earlier Firestore version: nothing is copied over automatically. Results still held in a browser upload on the next sign-in; the rest start fresh.
- Page changes are smooth: `src/modules/router.js` swaps the page body in place and keeps the sidebar and Firebase connection alive. A page script that adds a `window`/`document` listener or a timer should register it with `FTR.listen(...)` / `FTR.cleanup(...)` so it is removed when you leave the page. If anything fails, it falls back to a normal page load (and always does when opened as a plain file).

## Daily challenge
Practice > Daily gives everyone the same text for the day (the date in Cambodia time): four built-in quotes in Khmer, 40 words in English. Words added by the admin are not used. There is no leaderboard.

## Levels
The Levels page has a **Reset progress** panel: reset Level and XP, Achievements (with their counters) and/or Day streak. Test history is not deleted. A reset stamps `modes['rs~at']`, and the copy with the newer reset wins when devices sync, so old data cannot bring it back.

Speed, accuracy and explorer achievements are counted per language (Khmer and English each have their own). Level, XP, tests, characters, time and streak are shared. English numbers are stored in the existing `modes` and `learn` maps (`en:time`, `en~best`, `EN · home row`), so the database rules did not change.

Each finished test earns XP (characters typed, an accuracy bonus or penalty, personal best, first test of the day, day streak). Level L costs 100 + 40 x (L-1) XP; ranks change at levels 5, 10, 20, 30, 45, 65 and 90. Progress lives in one small record per account (`progress/{uid}`), so it keeps growing after old results roll out of the 200-result history. The first time an account opens the app its saved history is credited. XP is calculated in the browser, so it is a motivator, not a competition-grade score.

## Streak freeze
One missed day is forgiven: if you skip exactly one day, your next test keeps the streak going and uses the freeze. It recharges 7 days later. The day it was used is stored in `modes['fz~day']` (days since 1970). The Levels page shows whether it is ready. Resetting the day streak also recharges the freeze.

## Share card
After a test, **Share card** draws a 1080 x 1350 picture (WPM or characters, accuracy, consistency, time, level and rank, Khmer line) in your accent colour. On phones it opens the share sheet with the image (Facebook, Telegram and so on); on a computer use **Save image**. Nothing is uploaded.

## Animation
Motion is built with [anime.js](https://animejs.com) 5.1 (MIT), kept in `js/vendor/anime.umd.min.js` so nothing loads from a CDN. All of it lives in `src/modules/motion.js` (`FTM`) plus the "Motion" block at the end of `src/styles/app.css`.

| Where | What moves |
|---|---|
| Every page | Sidebar and top bar slide in on first load; page content rises in one block after another on every page change (router) |
| Practice | Mode, language and length chips slide in when the set changes and pop when you pick one; words and the on-screen keyboard build in; the key you press sinks on the keyboard and the hinted key lifts |
| While typing | The newest correct letter glows once; a mistake flashes red and nudges the line |
| Results | WPM, accuracy and other numbers count up; the chart line draws itself and mistake dots pop; a new personal best bursts; the XP bar fills with the theme spring |
| Progress, Levels | Totals count up and meters fill |
| Top bar | The level chip pops when your level changes |

Rules: only `transform` and `opacity` move; inline styles are removed when each animation ends so the theme's hover and press effects keep working. **Calm** motion (Settings) and the system "reduce motion" setting turn all of it off. If `anime.js` fails to load, the app works as before. To add motion to a new page, include the two script tags (anime, then `motion.js`) before `store.js`; the page entrance is automatic. To exclude an element from the entrance, give it `data-ftm="self"`.

## Smooth motion
The typing line scrolls with a critically damped spring (`src/modules/test.js`, `OMEGA` sets how snappy it is, 22 by default), so speed carries over from one key to the next. The visible caret (`#caret`) is pinned at 38% of the line and blinks only when you pause; the `.car` inside the words is a hidden marker used for measuring. While you type, the menus fade after a short delay (`app.css`, "Smoothness pass") so the first keystrokes get every frame. Page changes ease the old page out (120 ms, `router.js`) before the new one rises in. All of it is off in Calm motion and for reduced-motion systems.

Khmer progress is per character, not per cluster: while you are part-way through a cluster (the ក of ក្រោ) only the typed part lights up and the caret moves on at once. The font fuses a cluster into one glyph run, so colouring part of it would colour all of it; instead the full cluster stays in place and the typed characters are drawn over it, shaped on their own (`paint()` in `test.js`; `.mc` / `.pc` in `app.css`).
Vowels drawn before the letter but typed after it (េ ែ ៃ, and the left half of the split vowels ើ ឿ ៀ ោ ៅ, as in ពេ and ហើយ): until the vowel is typed, the typed letter is drawn in its own slot (to the right) and the vowel's slot stays muted; the offset is measured in `paint()` (`mw()`).

## Typing colours
Settings > Typing colours sets the colour of running (typed) text, coming-up text, mistakes and the caret, with presets for the running text and a live preview. They are saved in this browser (`prefs.colors`, so they are in the backup file too) and applied as CSS variables `--ft-typed`, `--ft-upcoming`, `--ft-miss`, `--ft-caret` by `FT.applyColors()` in `store.js` (and by a tiny script in the head of `index.html` and `pages/settings.html` so there is no flash). Empty means the theme's own colour. To use these colours elsewhere, read the variables with the theme colour as fallback, e.g. `color:var(--ft-typed,var(--text))`.
