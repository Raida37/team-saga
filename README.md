# The Thing of Five: a live, interactive saga on *The Five Dysfunctions of a Team*

This is a small web app for running an interactive session. You control the slides from your laptop, and the audience follows on their phones, sends reactions, answers quizzes and asks questions.

Everything here is **free** and can be done **in a web browser only**. You do not install anything on your laptop.

---

## Contents

0. [How it works (2 minutes)](#0-how-it-works)
1. [What you need](#1-what-you-need)
2. [Set up Firebase, the free real-time database](#2-set-up-firebase)
3. [Put the app online with GitHub Pages](#3-put-the-app-online-with-github-pages)
4. [Connect the two and test](#4-connect-the-two-and-test)
5. [Edit slides, memes and quizzes](#5-edit-slides-memes-and-quizzes)
6. [Run the session on the day](#6-run-the-session-on-the-day)
7. [Troubleshooting](#7-troubleshooting)
8. [Free limits and good to know](#8-free-limits-and-good-to-know)

---

## 0. How it works

There is **one website** with **two pages**:

| Page | Who opens it | What it does |
|---|---|---|
| `https://YOU.github.io/REPO/` | The audience, on their phones (via the QR code) | Shows the current slide. They cannot change slides. They always have 😂 ❤️ 👏 🔥 👍 buttons and an **Ask the speaker** button. On quiz slides they tap an answer. |
| `https://YOU.github.io/REPO/present.html` | Only you, on the laptop connected to the big screen | Full-screen slides. You change slides. Reactions float across the screen, quiz bars fill up live, and new questions pop up as sticky notes. |

**How they stay in sync:** both pages connect to **Firebase Realtime Database**, a free Google service. When you press → on the laptop, Firebase tells every phone "slide 5" within a fraction of a second. When someone taps 😂, it goes phone → Firebase → big screen.

**How only you control it:** you sign in on the presenter page with an email and password that you create in Firebase. Firebase's security rules only allow *your* account to change slides, see votes and questions, and mark questions answered. The audience needs no login.

**Hosting:** GitHub Pages serves the files for free. You upload and edit files on github.com in the browser.

---

## 1. What you need

- A **Google account** (for Firebase). A personal Gmail is fine.
- A **GitHub account**. Create one free at [github.com/signup](https://github.com/signup) if you do not have one.
- The file **`five-dysfunctions-live-app.zip`** that came with this manual.
- A laptop with Chrome or Edge, and your phone for testing.

**Unzip the file:** on Windows, right-click the zip → **Extract All**. On a Mac, double-click it. This is built into your computer, so nothing is installed. You will get a folder named `five-dysfunctions-live-app` with these files inside:

```
index.html          ← the phone page
present.html        ← your presenter page
README.md           ← this manual
database.rules.json ← security rules you will paste into Firebase
.nojekyll           ← tells GitHub Pages to serve files as they are (may be hidden; that is fine)
css/style.css       ← the look (ink, parchment, runes)
js/config.js        ← YOU EDIT THIS ONCE (Firebase keys)
js/slides.js        ← YOU EDIT THIS to change slides, memes and quizzes
js/…                ← app code, no need to touch
memes/              ← put your own meme images here (optional)
vendor/             ← confetti and QR code helpers
```

> **Tip:** You can rehearse right away. Once the site is online (Part 3), it runs in **demo mode** until you add Firebase keys. In demo mode, two tabs of the same browser sync with each other, so you can click through the whole deck.

---

## 2. Set up Firebase

Allow about 15 minutes. Keep a notepad open and paste three things into it as you go: the **database URL**, the **presenter UID**, and the **firebaseConfig** block.

### Step 1: Create a project
1. Go to [console.firebase.google.com](https://console.firebase.google.com) and sign in with your Google account.
2. Click **Create a project** (or **Add project**).
3. Name it, for example `team-saga`. Accept the terms and click **Continue**.
4. When asked about **Google Analytics**, switch it **off**, because you do not need it. Click **Create project** and wait, then click **Continue**.

> You stay on the free **Spark** plan. Never click "Upgrade" or add a card; you do not need to.

### Step 2: Create the Realtime Database
1. In the left menu open **Build → Realtime Database**. (If you do not see it, click **All products** and find **Realtime Database**.)
2. Click **Create Database**.
3. Choose a location close to you (for example *Singapore* for South Asia, *Belgium* for Europe, *United States* otherwise). Click **Next**.
4. Choose **Start in locked mode**. Click **Enable**.
5. At the top of the **Data** tab you will see a URL like
   `https://team-saga-default-rtdb.asia-southeast1.firebasedatabase.app`
   Copy it into your notepad as **database URL**.

> Pick **Realtime Database**, not **Firestore**. They are different products.

### Step 3: Turn on email and password sign-in
1. Left menu: **Build → Authentication**. Click **Get started**.
2. On the **Sign-in method** tab, click **Email/Password**.
3. Switch on the first toggle (**Email/Password**). Leave "Email link" off. Click **Save**.

### Step 4: Create your presenter account
1. Still in **Authentication**, open the **Users** tab and click **Add user**.
2. Enter an email (any address you control) and a strong password. Click **Add user**.
3. The new user appears in the list with a **User UID**, a long code like `pX9a2…Qz1`. Hover over it, click the copy icon, and paste it into your notepad as **presenter UID**.

### Step 5: Paste the security rules
1. Go back to **Realtime Database** and open the **Rules** tab.
2. On your computer, open `database.rules.json` from the unzipped folder in Notepad (Windows) or TextEdit (Mac). Both are built in. Select all the text and copy it.
3. In the Firebase Rules editor, select everything and delete it, then paste.
4. Replace **every** `PASTE_YOUR_PRESENTER_UID_HERE` with your presenter UID. There are **7** of them. Keep the single quotes around the UID, for example `auth.uid === 'pX9a2…Qz1'`.
   *Trick:* paste into Notepad first, use **Edit → Replace** (Ctrl+H) to replace all, then copy the result into Firebase.
5. Click **Publish**. If it shows a red error, a quote or comma probably got lost; paste again from the original file.

**What the rules do:** anyone can read the current slide, send a reaction, cast one vote per quiz and post a question. Only your account can change slides, read votes and questions, mark questions answered and reset the session. Votes are refused once you lock a quiz.

### Step 6: Get the web keys (firebaseConfig)
1. Click the **gear icon** next to *Project Overview* (top left), then **Project settings**.
2. On the **General** tab, scroll to **Your apps** and click the **`</>`** (Web) icon.
3. App nickname: `saga-web`. Leave **Firebase Hosting unchecked**. Click **Register app**.
4. You will see code containing `const firebaseConfig = { … };`. Copy **only the part between the curly braces, including the braces**, into your notepad. It looks like:
   ```js
   {
     apiKey: "AIzaSy…",
     authDomain: "team-saga.firebaseapp.com",
     databaseURL: "https://team-saga-default-rtdb.asia-southeast1.firebasedatabase.app",
     projectId: "team-saga",
     storageBucket: "team-saga.firebasestorage.app",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abc123"
   }
   ```
5. **Check that `databaseURL` is there.** If it is missing (this happens if you created the database after registering the app), add the line yourself using the database URL from Step 2.
6. Click **Continue to console**. Ignore the "npm install" instructions; you are not installing anything.

> The `apiKey` is **not a secret**. It only identifies your project, and the security rules from Step 5 protect your data. It is normal for it to be visible in a public website.

---

## 3. Put the app online with GitHub Pages

### Step 1: Create a repository
1. Sign in at [github.com](https://github.com), click **+** (top right) → **New repository**.
2. Repository name: `team-saga` (any name works; it becomes part of your link).
3. Choose **Public**. Free GitHub Pages needs a public repository.
4. Leave the other options off and click **Create repository**.

### Step 2: Upload the files
1. On the new, empty repository page, click the link **uploading an existing file**.
2. Open the unzipped `five-dysfunctions-live-app` folder on your computer. Select **everything inside it** (Ctrl+A or Cmd+A), including the `css`, `js`, `memes` and `vendor` folders, and drag it onto the GitHub upload area.
   - Drag the **contents**, not the outer folder. `index.html` must be at the top level of the repository.
   - Dragging folders works in Chrome and Edge. If a folder fails, open it on GitHub with **Add file → Upload files** and upload its files there.
3. Wait until every file is listed, then click **Commit changes** at the bottom.
4. Check the repository page. You should see `index.html`, `present.html`, and the folders `css`, `js`, `memes` and `vendor`.

### Step 3: Turn on GitHub Pages
1. In the repository, open **Settings** (top tab) → **Pages** (left menu).
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Branch: **main**, folder: **/ (root)**. Click **Save**.
4. Wait 1 to 2 minutes and refresh. A box appears: **"Your site is live at `https://YOUR-USERNAME.github.io/team-saga/`"**. That is your audience link.

You can now open `https://YOUR-USERNAME.github.io/team-saga/present.html` and the audience link in two tabs of the same browser to rehearse in demo mode.

---

## 4. Connect the two and test

### Step 1: Paste your keys into `js/config.js`
1. In your GitHub repository, open the `js` folder and click `config.js`.
2. Click the **pencil icon** (Edit this file).
3. Replace the empty `FIREBASE_CONFIG = { … }` block with the block from your notepad. It should look like this:
   ```js
   export const FIREBASE_CONFIG = {
     apiKey: "AIzaSy…",
     authDomain: "team-saga.firebaseapp.com",
     databaseURL: "https://team-saga-default-rtdb.asia-southeast1.firebasedatabase.app",
     projectId: "team-saga",
     storageBucket: "team-saga.firebasestorage.app",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abc123"
   };
   ```
4. Optionally change `SESSION_TITLE` (shown on phones).
5. Click **Commit changes…** → **Commit changes**.

### Step 2: Allow your site to sign in
Firebase only allows sign-in from websites you approve.
1. Firebase console → **Authentication** → **Settings** tab → **Authorized domains**.
2. Click **Add domain**, type `YOUR-USERNAME.github.io` (no `https://`, no `/team-saga`), and click **Add**.

### Step 3: Test with real phones
Wait about a minute after committing, because GitHub Pages needs time to update.

1. On your laptop, open `https://YOUR-USERNAME.github.io/team-saga/present.html`.
2. Sign in with the presenter email and password from Part 2, Step 4. The "DEMO MODE" badge should be **gone**, and the dot in the top-left should be **green**.
3. Scan the QR code on the title slide with your phone (or with 2 or 3 phones, if friends can help).
4. Check each item:
   - [ ] Press → on the laptop. The phone follows.
   - [ ] Tap 😂 ❤️ 👏 🔥 👍 on the phone. Emojis float up on the laptop. Tap one quickly 6+ times for a manga sound effect ("HAHAHA!!").
   - [ ] On a quiz slide, tap an answer on the phone. The bar fills on the laptop. Press **R** to reveal: the correct answer glows, confetti falls, and phones show their result.
   - [ ] Tap **Ask the speaker** on the phone and send a question. A sticky note pops up on the laptop. Press **Q** to see the wall, click a note, and it is stamped **ANSWERED**.
5. Afterwards, move the mouse to the bottom of the presenter screen and click **Reset** to clear the test votes and questions.

> **Hard refresh** if you do not see your changes: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac). On phones, close the tab and reopen the link.

---

## 5. Edit slides, memes and quizzes

All content lives in **`js/slides.js`**. Edit it on GitHub: open the file → pencil icon → change it → **Commit changes**. The site updates in about a minute.

Each slide is a block between `{` and `},`. The order of the blocks is the order of the slides. Instructions are at the top of the file. The main rules:

- Keep the **comma** after each `}`.
- Text goes inside quotes `'like this'`. If your text contains an apostrophe, write `\'`, for example `'Don\'t panic'`.
- After committing, open the presenter page. If it is stuck on "Lighting the torches…", you probably broke a comma or quote. Open the file's **History** on GitHub to see your last change, or press F12 → **Console** to see the error line.

### Slide types with examples

**Content slide** (bullets appear one by one each time you press →):
```js
{
  type: 'content', chapter: 'Saga I · Trust',
  title: 'What trust really means',
  bullets: [
    'First point, with <b>bold</b> if you like',
    'Second point'
  ],
  quote: 'Optional quote at the bottom',
  notes: 'Private notes, shown when you press N'
},
```

**Quiz with a correct answer** (`answer` counts from **0**: 0 = A, 1 = B, 2 = C…):
```js
{
  type: 'quiz', id: 'q-my-new-quiz', answer: 2,
  question: 'Who holds peers accountable?',
  options: ['The manager', 'HR', 'Peers', 'Customers'],
  explain: 'Shown after you press R.'
},
```

**Opinion poll** (no right answer): use `poll: true` and leave out `answer`.
Every quiz and poll needs a **unique `id`**. If you reuse an id, the votes get mixed.
Up to 6 options are supported.

**Meme with an emoji scene:**
```js
{ type: 'meme', top: 'Top caption', art: '🧔‍♂️🪓📧', bottom: 'Bottom caption', prompt: 'Tap 😂 if…' },
```

**Meme with your own picture:**
1. On GitHub, open the `memes` folder → **Add file → Upload files** → drop `boss.jpg` → **Commit**.
   Use simple file names: lowercase, no spaces.
2. In `slides.js` use `img` instead of `art`:
```js
{ type: 'meme', top: 'When the sprint ends', img: 'memes/boss.jpg', bottom: 'and nothing is done' },
```
Keep images under about 500 KB so phones load them quickly.

**Section card:** `{ type: 'section', rune: 'ᚦ', chapter: 'Saga II', title: 'Fear of Conflict', subtitle: '…' },`
Runes you can copy: ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ ᛇ ᛈ ᛉ ᛊ ᛏ ᛒ ᛖ ᛗ ᛚ ᛜ ᛞ ᛟ

**Other types:** `title` (shows the QR code on the big screen), `pyramid` (builds the five levels one by one), `questions` (the full sticky-note wall).

**Shuffle segments** by cutting and pasting whole blocks. The included deck goes: title → meme warm-up → icebreaker poll → the fable → pyramid → five sagas (section, content, quiz each) → recap poll → actions → questions wall → meme cool-down → thank you.

### Change the look
Colours are at the top of `css/style.css` (`--blood`, `--gold`, `--parch`…). Change a hex code to recolour everything.

---

## 6. Run the session on the day

### The day before
- [ ] Do a full run with at least 2 or 3 phones.
- [ ] Click **Reset** afterwards, or change `ROOM` in `js/config.js` (for example `"main"` → `"session-1"`) for a completely clean room.
- [ ] Charge your laptop and phone. Set up your **phone's mobile hotspot** as a backup Wi-Fi.

### At the venue (15 minutes before)
1. Connect the laptop to the projector or TV (HDMI).
2. Choose a display mode:
   - **Mirror (simplest):** the audience sees exactly your screen. The control bar only appears when your mouse is at the bottom edge. Do **not** press **N** (notes) while mirrored, because everyone would see them.
   - **Extend (pro):** drag the presenter browser window onto the projector and press **F**. Keep notes in a second presenter tab on your laptop screen, or print them.
3. Open `…/present.html` in Chrome, sign in, and press **F** for full screen.
4. Check the **green dot** (top-left) and that the **DEMO MODE** badge is gone.
5. Stop the laptop from sleeping: on Windows, Settings → System → Power → Screen "Never"; on a Mac, System Settings → Lock Screen → "Never".
6. Turn up the brightness and turn off notifications (Focus or Do Not Disturb).

### Presenter controls

| Key | Action |
|---|---|
| → / Space / PageDown | Next bullet, then next slide (presentation clickers work) |
| ← / PageUp | Back |
| **R** | Reveal the quiz answer and results on phones (also locks voting) |
| **L** | Lock or unlock voting |
| **Q** | Open or close the question wall (click a note to mark it answered) |
| **N** | Speaker notes |
| **F** | Full screen |
| **C** | Clear floating reactions |
| **H** | Help |

Move the mouse to the **bottom of the screen** for the control bar, which has the same buttons plus **Reset** and **Sign out**. The ❓ number in the top-left shows unanswered questions.

### Suggested flow (60 to 75 minutes)
1. **Title (3 min):** everyone scans the QR code. Ask them to tap ❤️ to check it works.
2. **Mead Hall warm-up (7 min):** four memes. Pause on each and let the reactions flow. Finish with the icebreaker poll.
3. **The fable and pyramid (8 min):** build the pyramid level by level, then run the base quiz.
4. **The five sagas (35 min):** for each one, show the section card, content, and a quiz or poll. Press **R** after most people have voted, then discuss.
5. **Recap and "our team" poll (7 min):** discuss the top answer honestly.
6. **Questions wall (10 min):** answer the sticky notes and click each one as you go.
7. **Cool-down memes and thank you (3 min).**

### If something goes wrong live
- **Phones stuck:** tell people to refresh the page. The app picks up the current slide automatically.
- **Laptop browser crashed:** reopen `present.html`. It resumes on the same slide.
- **Venue Wi-Fi blocks it:** switch the laptop to your phone hotspot. The audience can use mobile data.
- **Total failure:** the presenter page still works as plain slides. Keep presenting with the arrow keys.

---

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| Presenter page says **DEMO MODE** | `js/config.js` still has an empty `apiKey` or `databaseURL`. Paste your keys (Part 4, Step 1), wait a minute, then hard refresh. |
| "This website is not in Firebase → Authorized domains" | Add `YOUR-USERNAME.github.io` in Authentication → Settings → Authorized domains. |
| "Email or password is wrong" | Reset the password in Firebase → Authentication → Users → ⋮ → Reset password, or add a new user (then update the UID in the rules). |
| "Could not save slide … PERMISSION_DENIED" | The UID in the rules does not match your user. Copy the UID again (Part 2, Step 4) and re-publish the rules. |
| Stuck on "Lighting the torches…" | Usually a typo in `slides.js` or `config.js`. Press F12 → Console to see the error, or undo your last change via the file's History on GitHub. |
| Phones show "Could not connect" | Check the `databaseURL` in `config.js`. It must be the exact URL from the Realtime Database page. |
| Votes do not appear | Each quiz needs a unique `id`. Make sure voting is not locked (press **L**). |
| My edits do not show | Wait 1 to 2 minutes after committing, then hard refresh (Ctrl+Shift+R). Check the repository's **Actions** tab: a green tick means it is published. |
| GitHub page shows 404 | Make sure `index.html` is at the top of the repository (not inside a sub-folder) and Pages is set to `main` / `(root)`. |
| QR code points to the wrong address | The QR code always uses the address the presenter page was opened from. Open `present.html` from your github.io link, not a local file. |

---

## 8. Free limits and good to know

- **Firebase Spark (free) plan:** up to **100 people connected at the same time**, 1 GB stored and 10 GB downloaded per month. One session uses only a few megabytes. For an audience above about 90 people, run two rooms or ask about the paid plan.
- **GitHub Pages:** free for public repositories. Your slide text is publicly visible on GitHub. Your votes and questions are not, because Firebase stores them and only your account can read them.
- **Fonts** load from Google Fonts. With no internet, the page falls back to standard fonts but still works.
- **Reusing it for another talk:** change `ROOM` and `SESSION_TITLE` in `config.js`, and rewrite `slides.js`.
- **Spam protection:** each phone can send at most about 4 reactions per second and 25 per 10 seconds, and one question every 10 seconds. Questions are limited to 280 characters.
- **Art direction:** the style (ink panels, screentone, speed lines, parchment, Elder Futhark runes, Norse night sea) is original, inspired by historical seinen manga. It contains no copyrighted characters or artwork. If you add memes from the internet, use images you are allowed to share at work.

Skål, and good luck with the session! ⚔️
