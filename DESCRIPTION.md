# CSE Pathway: Overview

## 1. Purpose
A personal decision-and-preparation site for a CSE graduate moving into teaching in Bangladesh. It answers four questions in one place: where to apply for a lecturer post, when to apply for a masters at BUET, KUET, CUET or RUET, what to study for each, and how competitive the profile is.

**Audience:** a CSE graduate seeking lecturer posts and a public-university M.Sc. It also works for any similar candidate if `profile.json` is edited.

## 2. Contents at a glance
| Data | Count |
|---|---|
| Private universities listed | 111 (100 with a CSE department, 70 with a careers page) |
| Open lecturer posts tracked | 5, plus recent history and job aggregators |
| Masters universities | 4 (BUET, KUET, CUET, RUET) |
| Lecturer prep map | 6 segments, 19 subjects, 84 topics, 130 sample questions |
| Masters prep map | 6 segments, 13 subjects, 37 topics, 38 sample questions |
| Full topic list | 14 subjects, 167 topics (your list + BAUST syllabus) |
| Study plan | 16 weeks |

## 3. Pages and features
| Page | What it does |
|---|---|
| **Dashboard** (`/`) | Summary cards (universities, careers pages, open jobs, next M.Sc. window, salary reports); an upcoming timeline of job deadlines and masters windows; a generic hiring-calendar heatmap; median salary by tier; universities by division. |
| **Universities** (`/universities`) | Searchable, filterable list of all 111 universities: tier, division, CSE only, careers page only, minimum salary; sort options. Each card shows salary (reported or estimated), circular channels and notes. A star adds it to the watchlist. |
| **Map** (`/map`) | Interactive Leaflet map of the universities, loaded in the browser only. |
| **Jobs** (`/jobs`) | Open posts with a countdown to the deadline; recent history; job aggregators; the watchlist; a weekly check routine. |
| **Masters** (`/masters`) | A card per university with the next expected window and a confidence badge; detail panel with programme, intakes, pattern, cost estimate, fees, duration, seats, funding, eligibility, selection method, tips, past cycles with sources; cost chart and document checklist. |
| **Prep** (`/prep`) | Three tabs: Lecturer map, Masters map, Study plan. Segment, subject, topic, atomic subtopics, with written, viva, demo and MCQ questions. Search, segment and question-type filters, tick-off progress bars. The study plan has weekly tasks, exam formats and resources. |
| **Topic list** (`/topics`) | Full lecturer-test topic list built from your handwritten list and the BAUST CSE OBE syllabus 2021. Each topic has priority (must / should / good to know), question type (theory, math, code, diagram, viva) and source. A decision helper picks the next topics to study and ranks subjects by their share of a typical test. Filters, tick-off progress and print to PDF. |
| **My fit** (`/fit`) | Transparent fit score per tier (CGPA, publications, teaching, competitive programming, masters, public-university degree). Highlights to stress, gaps with fixes, a CV checklist, courses you can teach today, and good first targets. |
| **Topic subject pages** (`/topics/[subject]`) | One page per subject: tickable subtopics, priority and question-type filters, practice questions, deep links from search, previous/next navigation. |
| **AI Assistant** (`/assistant`) | Chat with Gemini that first retrieves matching records from your own data files (RAG: jobs, universities, masters, topics, profile) and cites them, optionally plus Google Search, and one-click web-search updates for jobs, M.Sc. windows and career pages, which you review and then apply. |
| **Settings** (`/settings`) | Gemini accounts from environment variables, default account and model, editable prompts, activity log. The chat also has its own account/model picker with one-click retry on another model when a quota runs out. |
| **Guide** (`/guide`) | FAQ for lecturer candidates, masters candidates and how to use the site. |

## 4. Cross-cutting functions
- **Bilingual:** English and Bangla toggle in the top bar.
- **Light and dark themes**, glass sidebar (collapsible) and mobile drawer, Ctrl+K command palette, scroll progress, back-to-top.
- **Brand:** CSE Pathway logo and its navy/orange palette.
- **JSON database:** all content lives in `src/data/*.json`, with no backend or login.
- **Saved progress:** topic ticks, plan weeks, CV checklist, watchlist and language are stored in the browser (localStorage).
- **Date logic:** countdowns, "days left" and upcoming-event filtering are calculated from today's date in the browser.
- **Honest data labels:** expected dates carry a confidence level; salaries without a source are marked as estimates.

## 5. Typical activities (how it is used)
1. **Weekly (10 min):** open Jobs, check the watchlist careers pages and bdjobs alert, update `jobs.json`.
2. **Applying:** pick a target in Universities, check requirements, tick the CV checklist in My fit, send the application.
3. **Masters tracking:** watch the next expected window per university and prepare documents from the checklist.
4. **Daily study:** follow the 16-week plan and tick topics on the Prep page; review the questions for each topic.
5. **Interview prep:** use demo and viva questions in the Lecturer map.
6. **Monthly:** review gaps in My fit and refresh salary and tier data.

## 6. Technology
Next.js 16 (app router, JavaScript only), React 19, Tailwind CSS 4, Recharts for charts, Leaflet and react-leaflet for the map. It is statically prerendered, with no server dependencies.

## 7. Maintenance
Edit the JSON files and refresh. Update `jobs.json` weekly: set `verifiedOn`, add new posts, and move expired ones to `recentHistory`.

## 8. Known limits
- Masters dates are predictions from past cycles, and unsourced salaries are estimates.
- NSU, UIU and bdjobs could not be checked automatically; verify those by hand.
- The hiring calendar is a generic semester pattern, not measured per university.
- Progress is stored per browser, so it does not sync across devices.
- The fit score is guidance based on a simple weighting, not a prediction.

## 9. Ideas for next versions
Email or calendar reminders for deadlines, a per-application tracker (applied, test, interview), a measured hiring calendar, a shareable public version with the personal profile removed, and a deployment on a static host.
