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

## Add PDF materials

Drop a PDF into a subject folder under `public/materials/<folder>/` (a new folder is created automatically and appears as a filter). `npm run dev` / `npm run build` run `scripts/build-materials.mjs`, which rebuilds `src/data/materials.json`; the page is `/materials` with in-page preview. Optional nicer titles and Bangla folder names go in `public/materials/_meta.json`. Then `git add . && git commit && git push` and the live site updates.

## Study planner (`/planner`)

A topic checklist for lecturer written-test preparation: 12 subjects from 12 Dec 2026 to 24 Jan 2027, each topic marked Must do / Should do / Good to do, with the exam questions to answer in your notebook and links to the site's lectures, practice and MCQ bank.

- Topics and questions live in `content-planner/*.md` (format in `content-planner/README.md`). Change the start date in `content-planner/_config.json`. `npm run planner:build` rebuilds `src/data/planner.json` and lists any broken link.
- Ticks are saved to `src/data/planner-progress.json` when you press **Save** (or Ctrl+S). Unsaved ticks are also kept in the browser until saved.
- **On this computer** the file is written directly. Commit it when you push.
- **On the live site** the disk is read-only, so Save commits the file to GitHub. Add these in Vercel → Settings → Environment Variables, then redeploy:
  - `GITHUB_TOKEN`: a fine-grained token for this repository only, with **Contents: Read and write**.
  - `ASSISTANT_PASSWORD` (already used by the assistant): the page asks for it before the first save.
  - Optional: `GITHUB_REPO` (`owner/name`) and `GITHUB_BRANCH`, if Vercel's git variables are not available.
- `vercel.json` skips a redeploy when a commit only changes `planner-progress.json`. Run `git pull` before working locally so your computer has the ticks made on the live site.

## Update the data

Edit the files in `src/data` (`universities.json`, `jobs.json`, `masters.json`, `prep-lecturer.json`, `prep-masters.json`, `profile.json`) and refresh. Update `jobs.json` weekly: set `verifiedOn`, add new posts, and move expired ones to `recentHistory`.

Salaries without a source are estimates and masters dates marked "expected" are predictions. Confirm both on the official portals.

## AI assistant (Gemini + Google Search)

Open **AI Assistant** in the sidebar.

- **Chat**: ask about circulars, deadlines, salaries, admissions or study plans. Works in English and Bangla.
  - **Your database (RAG)**: every question is first matched against all JSON files in `src/data` (universities, jobs, masters, topics, prep maps, profile) with a BM25 keyword index (`src/lib/assistant/retrieve.js`). The best records go into the prompt, the answer cites them as `[file#id]`, and the chat shows them as **From your database** chips that open the matching page. A small Bangla→English word list lets Bangla questions match English data. The index rebuilds itself when a data file changes, so applied updates are searchable at once. No extra API calls or embeddings are used.
  - **Web search**: with the toggle on, Gemini also uses Google Search grounding and lists its web sources (needs billing on the key's Google project; without it, chat falls back to the database only and says so).
  - To see what would be retrieved for a question without calling Gemini, open `http://localhost:3100/api/assistant/search?q=your+question`.
- **Update data**: three one-click tasks search the web and propose changes to `jobs.json`, `masters.json` and `universities.json` (15 universities per run). You review every change before pressing **Apply**; the old file is backed up to `.assistant/backups/`.

### Setup

1. Get a key at https://aistudio.google.com/apikey (a second Google account or project gives a second, separate quota).
2. Copy `.env.example` to `.env.local` and fill in `GEMINI_API_KEY_1`, `GEMINI_API_KEY_2` (models and labels are optional). Restart `npm run dev`.
3. **Settings** shows the accounts: pick the default with **Use this**, choose its model (**Load models** also tests the key), and edit the prompts.
4. **Switch model in the chat**: the bar above the chat picks the account and model for each question (saved in the browser). Every model has its own free quota, so when one is used up or busy the error offers **Retry with …** the next model or account in one click.

Pending proposals, backups and prompt edits live in `.assistant/` (git-ignored). On your computer no password is needed; anywhere else the assistant needs `ASSISTANT_PASSWORD` (see Deploy below).

### Prompts

The default prompts are in `src/lib/assistant/prompts.js`. You can edit them on the Settings page; the edited text is saved in `.assistant/settings.json`, and **Reset to default** restores the original.

## Deploy on Vercel (use it from anywhere)

1. Push this repository to GitHub.
2. On [vercel.com](https://vercel.com) choose **Add New → Project**, import the repository and keep the defaults (Next.js is detected).
3. Before pressing **Deploy**, open **Environment Variables** and add (see `.env.example`):

   | Name | Value |
   |---|---|
   | `GEMINI_API_KEY_1`, `GEMINI_API_KEY_2` | your Gemini keys (copy from `.env.local`) |
   | `GEMINI_MODEL_1`, `GEMINI_MODEL_2` | e.g. `gemini-flash-lite-latest` |
   | `GEMINI_LABEL_1`, `GEMINI_LABEL_2` | names shown in Settings |
   | `GEMINI_ACTIVE` | `1` or `2`: the default account |
   | `ASSISTANT_PASSWORD` | a long password (the one in `.env.local` works) |

4. Deploy. Every later `git push` redeploys automatically. After changing a variable, use **Deployments → Redeploy**.

How it behaves once deployed:

- All pages are public. **AI Assistant** and **Settings** ask for `ASSISTANT_PASSWORD` once per browser (a signed, http-only cookie lasts 30 days; **Lock assistant** signs out). Without the variable the assistant stays off remotely. On your own computer (`npm run dev`) no password is asked.
- Keys stay on the server and are never sent to the browser.
- Vercel's disk is read-only, so changes made on the Settings page there are temporary, and **Apply** for data updates is refused. Run updates on your computer, apply them, then push; Vercel redeploys with the new data.

## Bank & Govt ICT section (`/bank`)

Preparation for Bangladesh Bank AD (ICT), other bank IT/Officer posts and BCS/govt ICT. 19 topics (15 ICT + Math, English, Bangla, General knowledge), about 12,900 practice questions and 177 real past questions.

| Part | Where |
|---|---|
| Topics list | `content-bank/topics.json` (15 topics) |
| Lecture + questions | `content-bank/<topic>/lecture.md`, `q1.json` rows `[question, [options], answerIdx, explanation, level(1-3), year?, exam?]` |
| Computed questions | `node scripts/gen-questions.mjs` writes `content-bank/<topic>/q-gen.json` (answers computed by code: number systems, logic, subnetting, scheduling, page replacement, SQL results, RSA, math...). Seeds are fixed, so output is reproducible. Raise volume with `GEN_SCALE=5`. |
| Real past questions | `content-bank/archive.json` (merge new ones with `node scripts/merge-scribd.mjs <file.jsonl>`) |
| Build | `npm run bank:build` (also runs on `predev`/`prebuild`); validates answers, duplicates, explanations; writes `public/bank/*.json` and `src/data/bank-index.json` |
| Pages | `/bank` (index), `/bank/<topic>` (lesson), `/bank/qbank` (3-panel MCQ bank, practice + timed exam), `/bank/exam` (mock exam), `/bank/archive` (by year) |

Answers and explanations are written by us; where a published answer key looks wrong the explanation says so.
Progress is stored in the browser (`localStorage`, key `qstate`).
