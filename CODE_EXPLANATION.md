# PrepPilot – Complete Source Code Explanation

## 1. Purpose of every file

### HTML
| File | Purpose |
|---|---|
| `index.html` | Landing page (hero, features, company cards, question-bank counts, how it works, footer). Fully static except a small inline script that fills company cards and counts from `questions.js`. |
| `dashboard.html`, `companies.html`, `aptitude.html`, `technical.html`, `coding.html`, `mock-interview.html`, `analytics.html`, `bookmarks.html`, `progress.html`, `readiness.html` | Identical shells: an empty `<div id="app">`, the CSS links, and the scripts (Chart.js, `storage.js`, `questions.js`, `app.js`). The attribute `data-page` on `<body>` tells `app.js` which page to render. |

### CSS
| File | Purpose |
|---|---|
| `css/style.css` | Design tokens (colour variables, dark-mode overrides), base typography, cards, buttons, form inputs, grids, landing-page styling. |
| `css/dashboard.css` | App layout: sidebar, main area, quiz options, question navigator palette, progress meters, notes, tables. |
| `css/responsive.css` | Media queries: grids collapse at 900px/700px, sidebar becomes a slide-in menu on mobile. |

### JavaScript
| File | Purpose |
|---|---|
| `js/storage.js` | LocalStorage wrapper (`Store`), theme restore, date helper, activity logging and streak calculation. |
| `js/questions.js` | All datasets: `APT`, `TECH`, `HR`, `CODE`, `COMPANIES`. |
| `js/app.js` | Layout, helpers, bookmarks, statistics, readiness formula, and every page's logic. |

## 2. Important functions

### storage.js
- `Store.get(key, default)` – reads `pp_<key>` from LocalStorage and `JSON.parse`s it; returns the default on missing/corrupt data (wrapped in try/catch).
- `Store.set(key, value)` – `JSON.stringify`s and saves; alerts if storage is blocked.
- `Store.reset()` – removes every `pp_` key except the theme.
- `logActivity(q, c)` – adds one session plus `q` questions and `c` correct answers to today's entry in `pp_days`.
- `streak()` – counts consecutive days with activity going backwards from today (or yesterday if today has none).

### questions.js
- Helper constructors `A`, `T`, `H`, `C` build question objects; `.map((q,i)=>({...q,id:i+1}))` assigns unique IDs.
- Aptitude: `{id, sub, diff, q, o[4], a (index of correct option), e (explanation)}`. Technical: `{id, sub, topic, diff, q, a}`. HR: `{id, q, k (keywords), s (sample answer)}`. Coding: title, statement, input/output, sample, constraints, hint, solution.

### app.js – helpers and shared logic
- `$`, `esc` (escapes HTML to prevent injection), `avg`, `pct` (rounded percentage, 0 if denominator is 0), `shuffle` (Fisher–Yates), `fmtD`.
- `layout()` – draws sidebar + empty `#view`, highlights the current page; `view(html)` fills `#view`.
- `toggleTheme()` – flips `data-theme="dark"` on `<html>` and saves it. `resetAll()` – confirm, `Store.reset()`, go to dashboard.
- `stats()` – walks all saved tests and returns per-subject `{a: attempted, c: correct}`, total attempted, correct and accuracy.
- `readiness()` – computes the five component scores and the weighted total (section 3.6).
- `weakSubjects(S)` – subjects never attempted or below 60%; used for "Recommended practice".
- `chart(id, config)` – creates a Chart.js chart, with a fallback message if the CDN did not load.

### app.js – page functions (all stored in the object `P`)
- `P.dashboard` / `saveName` – summary cards, readiness, weak-subject recommendations, recent tests; name input with validation (≥2 characters).
- `P.aptitude`, `aptStart`, `aptTick`, `aptRender`, `aptGo/aptPick/aptClear/aptMark`, `aptSubmit` – the test engine (section 3).
- `P.analytics` (+ `grp`) – result page: stat cards, doughnut and bar charts, difficulty table, weak/strong topics, recommendations, per-question review.
- `P.technical`, `techList`, `techCard`, `filt`, `filterBar`, `known` – searchable/filterable Q&A with save and "understood" toggles.
- `P.companies`, `showCo`, `coList` – company cards and a detail panel.
- `P.coding`, `codeShow`, `codeCheck`, `codeSolved` – problem viewer, draft auto-saving, syntax check, hint/solution, mark solved.
- `P['mock-interview']`, `mockNew`, `mockForm`, `mockEval` – random HR question and keyword-based evaluation.
- `P.bookmarks`, `bmPick` – saved questions grouped by subject; clicking an option reveals right/wrong and the explanation.
- `P.progress` – last-7-day table, 30-day accuracy, streak, sessions, accuracy trend line chart.
- `P.readiness` – readiness score, component table, strengths, weaknesses with actions.
- Last line: on `DOMContentLoaded`, run `P[document.body.dataset.page]()` inside try/catch.

## 3. How the key systems work

### 3.1 Quiz timer
In `aptStart()` the end time is saved: `end = Date.now() + minutes × 60000`. `setInterval(aptTick, 500)` runs twice a second. `aptTick()` computes `remaining = end − Date.now()`; if it is ≤ 0 it calls `aptSubmit(true)` (auto-submit with an alert), otherwise it shows `mm:ss`. Using the clock (not a decrementing counter) keeps the timer accurate even if the browser throttles intervals. `aptSubmit` calls `clearInterval`.

### 3.2 Test state and navigation
The running test is held in memory in `TS = {qs, ans, rev, i, neg, t0, end}`: `qs` = shuffled selected questions, `ans[index]` = chosen option, `rev[index]` = marked for review, `i` = current question. Each button handler changes `TS` and calls `aptRender()` to redraw. The navigator colours: green = answered, amber = marked, outlined = current.

### 3.3 Scoring system (`aptSubmit`)
For each question: no answer → `'u'`; `answer === q.a` → `'c'`; else `'w'`. Then
`marks = correct − (negative marking ON ? wrong × 0.25 : 0)`.
Time taken = `min(now, end) − t0` in seconds; average per question = time ÷ total questions. The result `{date, secs, neg, marks, total, items[{id,sub,diff,st,sel}]}` is appended to `pp_tests`, `logActivity(correct+wrong, correct)` is called, and the browser goes to `analytics.html?t=<index>`.

### 3.4 Accuracy calculation
`Accuracy = Correct ÷ Attempted × 100`, where Attempted = Correct + Incorrect (unattempted excluded), via `pct()` (rounded; 0 if nothing attempted).
- Dashboard accuracy = all correct ÷ all attempted across every saved test (`stats()`).
- The bar chart on the result page shows **subject score** = correct ÷ *all questions in that subject* (unattempted count against you), so it can differ from accuracy. Weak = below 60%, strong = 75% or more.
- Every chart reads `pp_tests`; nothing is random.

### 3.5 Bookmarks
Each bookmark is a string key: `A<id>` for aptitude, `T<id>` for technical. They are stored as an array in `pp_bm`. `bm(key, button)` adds the key if absent or removes it if present, saves, and updates the button text (or reloads on the Saved page). `bookmarks.html` looks each key up in `APT`/`TECH`, groups by subject and renders it.

### 3.5b LocalStorage keys
| Key | Content |
|---|---|
| `pp_tests` | all test results |
| `pp_days` | `{ "YYYY-MM-DD": {s sessions, q questions, c correct} }` |
| `pp_bm` | bookmark keys |
| `pp_known` | technical question IDs marked understood |
| `pp_solved` | coding problem IDs marked solved |
| `pp_mocks` | mock interview scores |
| `pp_draft<id>` | saved code draft per coding problem |
| `pp_name`, `pp_theme` | user name, theme |

Data stays after refresh because LocalStorage persists in the browser; it is per browser and per device.

### 3.6 Mock interview and readiness
- Mock score = `70 × (keywords found ÷ total keywords) + 30 × min(words ÷ 50, 1)`, rounded. Missing keywords and a sample answer are shown.
- Readiness = `Σ(component % × weight) ÷ 100`: Aptitude 30% (non-verbal subjects' accuracy), Technical 20% (understood ÷ total), Coding 15% (solved ÷ total), Verbal 15% (Verbal Ability accuracy), Mock 20% (average mock score).

## 4. How the pages are connected
- The sidebar (`NAV` in `app.js`) links every app page; the logo links to `index.html`; `index.html` links to Dashboard, Aptitude and Companies.
- All app pages load the same three scripts, so they share data through LocalStorage rather than passing variables.
- Flow: **Aptitude → `aptSubmit` → `analytics.html?t=n`** → feeds **Dashboard, Progress, Readiness**. Technical/Coding/Mock activity also feeds Readiness. Bookmarks made on Technical or Result pages appear on **Saved**. Company panel buttons link to Aptitude, Coding and Mock Interview.

## 5. What to explain in your presentation
1. **Architecture:** shell HTML + `data-page` + `P` object (`app.js` last line, `layout`, `view`).
2. **Data design:** `questions.js` objects (`APT` structure) and why IDs are needed.
3. **Persistence:** `Store.get/set` and the key table above.
4. **Test engine demo:** `aptStart` → `aptTick` (timer) → `aptRender` → `aptSubmit` (scoring).
5. **Analytics:** formulas in `P.analytics`, `stats()`, and why charts use real data.
6. **Bookmarks:** `bm()` and the key format.
7. **Readiness:** `readiness()` weights and the disclaimer.
8. **Honest limitations:** simulated code execution, keyword-only mock scoring, small sample dataset, data is local to one browser.
9. **Live demo order:** take a 5-question test → see results → check dashboard/progress changes → bookmark a question → show readiness → toggle dark mode → reset progress.
