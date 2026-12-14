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
6. Admin > Firebase > **Download firebase-config.js**, replace `js/firebase-config.js`.
7. Publish (`firebase deploy` uses `firebase.json`) and add your domain under Authorized domains.

## Admin
The admin is panha.flynnman@gmail.com, with a verified email. To change it, edit
`ADMIN` in `js/cloud.js` and the address in `database.rules.json` and `js/rules.js` (rules.js is a copy of the rules file shown on the admin page).

## Files
    index.html, pages/       practice, progress, layout, settings, account, sign in, admin
    js/firebase-config.js    your Firebase web config
    js/router.js             smooth page changes (swaps the page in place, no reload)
    icons/, favicon.ico      app icon (tab, bookmarks, phone home screen)
    js/levels.js             XP, levels, ranks, achievements, streak freeze and lesson path (kept per account)
    js/share.js              the share card picture (canvas, made in the browser)
    js/cloud.js              sign-in state, live result sync, live site settings
    js/auth|verify|account|admin.js sign in, check-your-email, profile and admin pages
    js/test|data|keyboard.js the typing test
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
- Page changes are smooth: `js/router.js` swaps the page body in place and keeps the sidebar and Firebase connection alive. A page script that adds a `window`/`document` listener or a timer should register it with `FTR.listen(...)` / `FTR.cleanup(...)` so it is removed when you leave the page. If anything fails, it falls back to a normal page load (and always does when opened as a plain file).

## Levels
The Levels page has a **Reset progress** panel: reset Level and XP, Achievements (with their counters) and/or Day streak. Test history is not deleted. A reset stamps `modes['rs~at']`, and the copy with the newer reset wins when devices sync, so old data cannot bring it back.

Speed, accuracy and explorer achievements are counted per language (Khmer and English each have their own). Level, XP, tests, characters, time and streak are shared. English numbers are stored in the existing `modes` and `learn` maps (`en:time`, `en~best`, `EN · home row`), so the database rules did not change.

Each finished test earns XP (characters typed, an accuracy bonus or penalty, personal best, first test of the day, day streak). Level L costs 100 + 40 x (L-1) XP; ranks change at levels 5, 10, 20, 30, 45, 65 and 90. Progress lives in one small record per account (`progress/{uid}`), so it keeps growing after old results roll out of the 200-result history. The first time an account opens the app its saved history is credited. XP is calculated in the browser, so it is a motivator, not a competition-grade score.

## Streak freeze
One missed day is forgiven: if you skip exactly one day, your next test keeps the streak going and uses the freeze. It recharges 7 days later. The day it was used is stored in `modes['fz~day']` (days since 1970). The Levels page shows whether it is ready. Resetting the day streak also recharges the freeze.

## Share card
After a test, **Share card** draws a 1080 x 1350 picture (WPM or characters, accuracy, consistency, time, level and rank, Khmer line) in your accent colour. On phones it opens the share sheet with the image (Facebook, Telegram and so on); on a computer use **Save image**. Nothing is uploaded.

## Lesson path
Learn lessons follow an order (home row, top row, bottom row, ... for Khmer; see `PATH` in `js/levels.js`). A lesson opens when the one before it is passed: 90% accuracy with at least 20 correct characters. The best accuracy per lesson is kept in `learn` (the value 1 means "finished before accuracy was tracked" and counts as passed). Settings > Practice > Lesson path turns the lock off. Resetting Achievements also restarts the path.
