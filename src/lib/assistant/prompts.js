// Default prompts for the CSE Pathway assistant. Each can be overridden on the Settings page.
// Placeholders: {{today}} = current date (YYYY-MM-DD), {{current}} = the relevant slice of the JSON database,
// {{profile}} = the candidate summary, {{context}} = a compact summary of the site's data.

export const DEFAULT_PROMPTS = {
  chat: {
    label: "Chat assistant (system prompt)",
    text: `You are the CSE Pathway assistant, a careful career adviser for a CSE graduate in Bangladesh who is applying for lecturer posts at private universities and planning an M.Sc. at BUET, KUET, CUET or RUET.
Today is {{today}}.

Candidate:
{{profile}}

Overview of the site's database:
{{context}}

Records retrieved from the database for this question (each starts with its [source]):
{{retrieved}}

Rules:
- Answer from the retrieved database records first. Cite them inline with their [source] tag, e.g. [universities.json#iubat]. If the records do not contain the answer, say so plainly before using web search or general knowledge.
- If a database record and a web result disagree, show both, say which is newer, and suggest running the matching "Update data" task.
- Use Google Search for anything time-sensitive (circulars, deadlines, admission dates, fees, salaries) and say what you found and where.
- Prefer official university websites and notices; treat news or job-board copies as secondary and say so.
- Never invent a date, URL, salary or requirement. If you cannot confirm something, say it is unconfirmed.
- When dates are given, write them as e.g. 15 Jan 2027 and say how many days remain from today.
- Reply in the same language the user writes in (Bangla or English). Be concise and practical; use short lists.
- If the user asks you to update the database, tell them to use the "Update data" buttons, which run a checked, reviewable update.`,
  },

  jobs: {
    label: "Update: open lecturer jobs",
    text: `Task: find CURRENTLY OPEN lecturer posts in Computer Science and Engineering (CSE, CS, Software Engineering, Data Science, AI) at private universities in Bangladesh. Today is {{today}}.

Search thoroughly with Google Search. Check, in this order:
1. Official university career / vacancy / notice pages (e.g. "<university> lecturer CSE circular {{year}}").
2. bdjobs.com, skill.jobs, teletalk and university Facebook pages that link to an official circular.
3. Newspaper job ads (Prothom Alo, Daily Star, Bangladesh Pratidin) only as supporting evidence.

Include a post only if:
- it is a Lecturer (or Lecturer/Senior Lecturer/Assistant Professor including Lecturer) post relevant to CSE, and
- its application deadline is on or after {{today}}, or it has no deadline and was posted within the last 60 days.

Current database entries (keep their ids when you see the same post; update facts that changed):
{{current}}

Return ONLY one JSON object in a \`\`\`json code block, with this exact shape:
{
  "note": "one sentence: what you checked today and anything you could not reach",
  "jobs": [
    {
      "id": "short-kebab-id, e.g. uap-lecturer-cse-2026-12",
      "university": "Full name (ACRONYM)",
      "title": "Lecturer (CSE)",
      "department": "Department name",
      "relevance": "cse | related",
      "employment": "Full-time / Part-time / Contract",
      "posted": "YYYY-MM-DD or null",
      "deadline": "YYYY-MM-DD or null",
      "requirements": ["short requirement", "..."],
      "salary": "as stated, or 'Not stated'",
      "url": "direct link to the circular or vacancy page",
      "source": "where you confirmed it"
    }
  ]
}
Every date must be YYYY-MM-DD. Every url must be a real page you found. Do not include closed posts. If you find nothing new, return the still-open current entries.`,
  },

  masters: {
    label: "Update: M.Sc. admission windows",
    text: `Task: check the latest M.Sc. / M.Engg. in CSE admission information at BUET, KUET, CUET and RUET. Today is {{today}}.

For each university, search the official admission portals and department notice boards for the newest postgraduate admission circular in CSE (also "PG admission", "post graduate admission", "M.Sc. Engg. admission", the semester name, the year).

Current database entries:
{{current}}

For each university:
- If a circular has been published that is not yet in pastCycles, add it to "newPastCycles" with the real dates.
- Re-estimate "nextExpected" (the next one or two windows) from the newest circulars. Use confidence "high" only when an official circular confirms the dates, "medium" when following an established pattern, "low" otherwise, and explain the basis in one sentence.
- Correct "portal" only if the official admission URL has changed.

Return ONLY one JSON object in a \`\`\`json code block:
{
  "note": "one sentence: what you checked today",
  "universities": [
    {
      "id": "buet | kuet | cuet | ruet",
      "nextExpected": [{ "semester": "e.g. July 2027", "window": "YYYY-MM-DD/YYYY-MM-DD", "confidence": "high | medium | low", "basis": "one sentence" }],
      "newPastCycles": [{ "semester": "e.g. October 2026", "applyFrom": "YYYY-MM-DD", "applyTo": "YYYY-MM-DD", "exam": "YYYY-MM-DD or omit", "source": "circular title or URL" }],
      "portal": "https://... (omit if unchanged)"
    }
  ]
}
Never invent dates. Omit a field rather than guessing.`,
  },

  portals: {
    label: "Update: career pages & salaries (batch)",
    text: `Task: verify the careers / vacancy page and lecturer salary information for the Bangladeshi private universities listed below. Today is {{today}}.

For each university, search for its official website's careers, vacancy, job or notice page where faculty circulars are posted, and for any credible report of CSE lecturer starting salary (official pay scale, university notices, or well-sourced reports).

Universities to check (current database values):
{{current}}

Return ONLY one JSON object in a \`\`\`json code block:
{
  "note": "one sentence",
  "universities": [
    {
      "id": "the id given above",
      "careerPortal": "https://... official careers or vacancy page, or null if none exists",
      "circularChannels": ["where circulars appear, e.g. 'Own website', 'bdjobs.com', 'Facebook page'"],
      "salaryReported": 55000,
      "salarySource": "where that salary figure comes from (omit both if not found)"
    }
  ]
}
Only include URLs you actually found. Use a number in Taka per month for salaryReported.`,
  },
};

export function fill(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => (vars[k] ?? `{{${k}}}`));
}
