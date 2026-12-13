# Flynn Typing

A Khmer typing test (NiDA layout) in the Soft Glass theme. Plain HTML, CSS and JavaScript: no build step.

## Run
    python3 -m http.server 8000      then open http://localhost:8000
Practice works as a plain file too, but sign-in needs a web server.

## Connect Firebase (once)
1. Firebase console: create a project and add a **Web app**.
2. **Authentication > Sign-in method:** enable Email/Password and Google.
3. **Firestore Database:** create it, then publish `firestore.rules`.
4. Open `pages/admin.html`, paste the web config, **Use in this browser**.
5. Create an account with panha.flynnman@gmail.com and verify the email (or use Google).
6. Admin > Firebase > **Download firebase-config.js**, replace `js/firebase-config.js`.
7. Publish (`firebase deploy` uses `firebase.json`) and add your domain under Authorized domains.

## Admin
The admin is panha.flynnman@gmail.com, with a verified email. To change it, edit
`ADMIN` in `js/cloud.js` and the address in `firestore.rules` and `js/rules.js`.

## Files
    index.html, pages/       practice, progress, layout, settings, account, sign in, admin
    js/firebase-config.js    your Firebase web config
    js/cloud.js              sign-in state, result sync, site settings
    js/auth|account|admin.js the three account pages
    js/test|data|keyboard.js the typing test
    js/vendor/               Firebase SDK 12.19.0 (compat)
    firestore.rules          who may read and write what
    soft-glass/              theme kit

## Notes
- Guests keep results in the browser. On sign-in they move to the account.
- "Require sign-in" hides the test in the page only; the data is protected by the rules.
- WPM = correct characters / 5 / minutes. Tab or Esc restarts from the typing box.
