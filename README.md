# Job & Masters Portal (career-hub)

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
