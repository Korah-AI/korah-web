# Korah Web

[![Study with Korah. SAT and AP practice, AI tutoring, and tools for college prep.](docs/readme/korah-banner.png)](https://korah.app/)

Korah is a passion project that provides free exam prep resources to underrepresented communities.

[Open Korah](https://korah.app/) · [Explore the tools](#explore-korah) · [Develop locally](#local-development) · [Report an issue](https://github.com/Korah-AI/korah-web/issues)

## Explore Korah

| Area | What you can do | Source |
| --- | --- | --- |
| **SAT prep** | Take timed, full-length tests, work through the question bank, or get a practice set based on your weakest skills. | [SAT dashboard](korah-bot/sat/dashboard.html) · [Practice tests](korah-bot/sat/practice-test/index.html) · [Tailored practice](korah-bot/sat/tailored.html) |
| **Daily study** | Build a study plan around your test date, track progress, and practice SAT vocabulary with quizzes and flashcards. | [Study planner](korah-bot/sat/study-plan.html) · [Vocabulary](korah-bot/sat/vocab/learn.html) · [Problem of the day](korah-bot/potd/index.html) |
| **AP prep** | Browse multiple-choice and free-response questions by course, take practice exams, and review your progress. | [AP hub](korah-bot/ap/home.html) · [Question bank](korah-bot/ap/practice.html) · [Practice exams](korah-bot/ap/exams.html) |
| **AI tutoring and study tools** | Ask Korah for help, work through math with Desmos, and create study guides, flashcards, or practice tests. | [Korah chat](korah-bot/chat.html) · [Math chat](korah-bot/sat/math-chat.html) · [Study tools](korah-bot/study/feed.html) |
| **College prep** | Draft an essay and get feedback, or explore colleges with SAT score and admissions data. | [Essay tools](korah-bot/college-prep/index.html) · [College Match](korah-bot/sat/college-match/index.html) |

<details>
<summary><strong>See the SAT question bank</strong></summary>

[![Korah SAT Question Bank with filters for section, domain, skill, and difficulty](korah-bot/logo-images/feature-question-bank-2026.png)](korah-bot/sat/questions.html)

</details>

## Local development

Korah is mostly vanilla HTML, CSS, and JavaScript. Clone the repository, edit the files, and push your changes. No runtime or build step is needed.

```sh
git clone https://github.com/Korah-AI/korah-web.git
```

## Project layout

| Path | What's inside |
| --- | --- |
| [korah-bot/](korah-bot/) | Landing page and browser app, built with HTML, CSS, and JavaScript |
| [korah-bot/api/](korah-bot/api/) | Vercel functions for Gemini, SAT data, and College Match |
| [korah-bot/tests/](korah-bot/tests/) | App tests and recorded question fixtures |
| [scripts/](scripts/) | AP content builders, validators, and tests |
| [docs/](docs/) | Architecture notes, UI patterns, and feature specs |

<details>
<summary><strong>API routes and contributor docs</strong></summary>

| Route | Purpose |
| --- | --- |
| [POST /api/r](korah-bot/api/r.js) | Gemini-backed chat |
| [POST /api/generate-study-item](korah-bot/api/generate-study-item.js) | Generates study materials |
| [GET /api/sat/q](korah-bot/api/sat/q.js) · [GET /api/sat/qi](korah-bot/api/sat/qi.js) · [GET /api/sat/s](korah-bot/api/sat/s.js) | SAT question list, question detail, and bank statistics |
| [GET /api/college/c](korah-bot/api/college/c.js) | College Match data built from the U.S. Department of Education College Scorecard |

Keep existing route names stable when editing their handlers. Set `GEMINI_API_KEY` in the server environment to run the AI endpoints.

[SAT question API](docs/sat-questions-api.md) · [SAT analytics](docs/sat-analytics-architecture.md) · [UI patterns](docs/WIZARD-UI-PATTERNS.md) · [Vercel configuration](korah-bot/vercel.json)

</details>

## Repo map

`graphify-out/` is a knowledge graph of the repo (files, functions, imports, doc links) built with [Graphify](https://github.com/Graphify-Labs/graphify). The maintainer builds it and commits it, so you don't need to install or run Graphify.

Open `graphify-out/graph.html` for the interactive view, or read `graphify-out/GRAPH_REPORT.md` for the main hubs and how files connect.

[Earlier development notes and roadmap](https://github.com/Korah-AI/korah-web/blob/ae5644efe6221a13d17b7496e4367d2f0ed3b833/README.md) · [Back to top](#korah-web)
