# CSE Pathway (career-hub)

_Learn · Prepare · Grow._

A Next.js (JavaScript) site for a teaching career switch in Bangladesh:

- **Masters admission** at BUET, KUET, CUET and RUET: dates, costs, eligibility, past cycles.
- **Lecturer jobs** at private universities with a CSE department: careers pages, open posts, salary, map.
- **Prep**: atomic topic maps with sample questions for lecturer tests and masters exams, plus a 16-week study plan.
- **My fit**: how a profile lines up with each university tier.
- English and Bangla toggle. JSON files in `src/data` are the database.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Update the data

Edit the files in `src/data` (`universities.json`, `jobs.json`, `masters.json`, `prep-lecturer.json`, `prep-masters.json`, `profile.json`) and refresh. Update `jobs.json` weekly: set `verifiedOn`, add new posts, and move expired ones to `recentHistory`.

Salaries without a source are estimates and masters dates marked "expected" are predictions. Confirm both on the official portals.

## AI assistant (Gemini + Google Search)

Open **AI Assistant** in the sidebar.

- **Chat**: ask about circulars, deadlines, salaries, admissions or study plans. Answers use Google Search grounding and list their sources. Works in English and Bangla.
- **Update data**: three one-click tasks search the web and propose changes to `jobs.json`, `masters.json` and `universities.json` (15 universities per run). You review every change before pressing **Apply**; the old file is backed up to `.assistant/backups/`.

### Setup

1. Get a key at https://aistudio.google.com/apikey.
2. Open **Settings**, add the key, press **Load models** to test it and pick a model.
3. Add more accounts (other Google accounts or projects) and switch between them with **Use this**.

Keys, pending proposals and backups live in `.assistant/` (git-ignored). The API routes refuse requests that are not from `localhost`, and updates write files, so run the site locally (`npm run dev`) to use them. A `GEMINI_API_KEY` (and optional `GEMINI_MODEL`) in `.env.local` also works as a fallback account.

### Prompts

The default prompts are in `src/lib/assistant/prompts.js`. You can edit them on the Settings page; the edited text is saved in `.assistant/settings.json`, and **Reset to default** restores the original.
