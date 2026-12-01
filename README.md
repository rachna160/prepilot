# PrepPilot – Smart Interview & Aptitude Preparation Platform
**Practice Smart. Prepare Better. Get Hired.**

A frontend-only placement-preparation web app: practice → test → evaluate → find weak topics → improve → repeat.

## Technologies Used
- HTML5, CSS3, Vanilla JavaScript (no frameworks, no backend)
- Browser **LocalStorage** for saving progress
- **Chart.js 4.4.1** via CDN for charts (internet needed for charts only)

## Setup
1. Unzip the project.
2. Open the `PrepPilot` folder in VS Code.
3. Install the *Live Server* extension, right-click `index.html` → **Open with Live Server**.
   (Double-clicking `index.html` also works.)

## Folder Structure
```
PrepPilot/
├── index.html          Landing page
├── dashboard.html      Student dashboard
├── companies.html      Company-wise preparation
├── aptitude.html       Timed aptitude test
├── technical.html      Technical Q&A
├── coding.html         Coding practice (simulated execution)
├── mock-interview.html HR mock interview
├── analytics.html      Test result & analytics
├── bookmarks.html      Saved questions
├── progress.html       Progress tracker
├── readiness.html      Placement readiness score
├── css/   style.css · dashboard.css · responsive.css
├── js/    storage.js · questions.js · app.js
├── assets/images/      (reserved, currently empty)
├── README.md
└── CODE_EXPLANATION.md
```

## How It Works
- Every app page is a small HTML shell with `<body data-page="name">`. `app.js` reads that name and runs the matching page function.
- Question data lives in `js/questions.js`; user data lives in LocalStorage (keys prefixed `pp_`).
- Taking an aptitude test stores the result; the dashboard, analytics, progress and readiness pages are all calculated from those stored results.
- **Accuracy** = Correct ÷ Attempted × 100. **Marks** = Correct − 0.25 × Wrong (only if negative marking is ON).
- **Readiness score** = weighted mix: Aptitude 30%, Technical 20%, Coding 15%, Verbal 15%, Mock interview 20%.
- Reset progress is in the sidebar (asks for confirmation).

## Important Notes
- Questions are curated practice questions, not official company questions.
- Coding "run" only checks JavaScript syntax; code is **not** executed.
- Mock-interview scoring uses keywords and answer length only; it is not human/AI evaluation.
- The readiness score is an estimated practice indicator, not a placement prediction.
- A test in progress is held in memory; refreshing the page mid-test abandons it.
- Current dataset: 20 aptitude, 16 technical, 8 HR, 4 coding questions (extend `js/questions.js`).

## New Modules
- **ATS Resume Tracker** (`ats.html`, `js/ats.js`): upload PDF/DOCX (PDF.js + Mammoth.js via cdnjs), paste a job description, get an *estimated* rule-based score = skills 50% + keywords 30% + sections 20%. Analyses are saved in `pp_ats`; the resume text is never stored. Report downloads as .txt.
- **AI Career Advisor** (`advisor.html`, `js/advisor.js`): chat with saved history (`pp_chats`), profile (`pp_profile`), roadmaps, interview advisor, daily plan (`pp_tasks`). It runs in **demo mode (rule-based, not AI)** unless you set `ADVISOR_API_URL` to your own secure backend (not included). It never provides job openings, salaries or placement statistics.
- Shared files: `css/modules.css` (new styles) and `js/app.js` (two new sidebar entries only).
