# Korah Web — Architecture & Structure Guide

## Overview
Korah Web is a single-page-application-style static site (no React, no build step) built with **plain HTML/CSS/JS + Alpine.js** for reactivity. It uses **Firebase Auth + Firestore** for backend, and a **Vercel serverless proxy (`/api/r`)** for AI calls. All pages share a common layout: sidebar navigation, top bar, and a main content area.

---

## 1. Project Structure

```
korah-bot/
├── index.html                 # Public landing page (site root)
├── home.html                  # Signed-in home dashboard (tabbed: SAT/ACT/AP/College Prep)
├── login.html                 # Authentication page
├── chat.html                  # Ask Korah (general chat)
├── app/sidebar-react.js       # Shared React sidebar (mounted by sidebar-loader.js)
├── sidebar-loader.js          # Loads the React sidebar bundle and stylesheet
├── auth-guard.js              # Polls auth, raises the auth wall if logged out
├── guest-gate.js              # Signed-out handling (browse-and-gate / auth wall)
├── korah.js                   # Global utilities (transitions, theme, etc.)
├── korah.css                  # Global design system (CSS variables, components)
├── transitions/               # Page transition animations
├── app/
│   ├── korah-chat.css         # Shared CSS (includes sidebar tab selector styles)
│   ├── korah-chat.js          # Chat engine (sessions, streaming, Desmos)
│   ├── timer-manager.js       # Practice timers
│   └── data/
│       └── firestore-store.js # Firestore CRUD + realtime listeners
├── sat/
│   ├── index.html             # SAT Question Bank
│   ├── dashboard.html         # SAT Dashboard (analytics)
│   ├── math-chat.html         # Desmos Math Chat
│   ├── study-plan.html        # SAT Study Planner wizard + calendar
│   ├── rush.html              # Practice Rush (timed drills)
│   ├── questions.html         # Question player
│   ├── css/
│   │   ├── sat.css            # SAT-specific styles
│   │   ├── sat-rush.css
│   │   ├── sat-math.css
│   │   └── sat-player-theme.css
│   ├── js/
│   │   ├── sat-shared.js      # SAT catalog, constants
│   │   ├── sat-bank.js        # Question bank UI
│   │   ├── sat-player.js      # Question player logic
│   │   ├── sat-rush.js        # Rush mode logic
│   │   ├── sat-analytics.js   # Dashboard analytics (Firestore)
│   │   └── study-plan.js      # Study planner data module (Firestore CRUD, AI calls)
│   └── data/desmos-json/      # Desmos templates
├── act/
│   └── index.html             # ACT Practice (coming soon page)
├── ap/
│   └── index.html             # AP Practice (coming soon page)
├── college-prep/
│   ├── index.html             # Essay list (saved essays, New Essay button)
│   ├── editor.html            # Setup screen + two-column editor/review (Tiptap)
│   ├── college-prep.css       # Essay annotator styles (highlights, cards, scores)
│   ├── js/
│   │   ├── editor.js          # Tiptap setup, decoration plugin, selection handling
│   │   ├── annotations.js     # Quote anchoring, card positioning, click-to-focus
│   │   ├── api.js             # AI prompts, /api/r calls, JSON parsing
│   │   ├── ask.js             # "Ask for feedback on this" popup over a selection
│   │   ├── scoring.js         # 6-dimension rubric, score rendering, deltas
│   │   └── store.js           # Firestore CRUD under users/{uid}/essays
│   └── data/
│       ├── schools.json       # School values with weights and sources
│       ├── prompt-archetypes.json  # Archetype definitions + value reweighting
│       ├── sample-essay.json  # Placeholder essay for local dev
│       └── canned-feedback.json  # Saved response blob for local dev
├── study/
│   ├── new.html               # Create study items (flashcards, guides, tests)
│   ├── item.html              # Study item detail
│   ├── guide.html             # Study guide viewer
│   ├── test.html              # Practice test player
│   ├── feed.html              # Study home feed
│   └── js/
│       ├── sidebar.js         # Study sidebar (history, items)
│       └── study-api.js       # AI content generation proxy
```

---

## 2. Core Architecture

### 2.1 Entry Point & Auth Flow
Every authenticated page follows this pattern (see `dashboard.html:587-634`):

```html
<script type="module">
  import { initializeApp } from "firebase-app.js";
  import { getAuth, onAuthStateChanged, signOut } from "firebase-auth.js";
  import { setupKorahDB } from "../app/data/firestore-store.js";
  import { initSatAnalytics } from "./js/sat-analytics.js";  // page-specific
  import { startAuthGuard } from '../auth-guard.js';

  const firebaseConfig = { ... };  // Same config everywhere
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);

  onAuthStateChanged(auth, async (user) => {
    if (!user) {                                 // No redirect. Guests stay put:
      startGuestSession();                       // browse-and-gate via
      initGuestGate('../');                      // initGuestGate(), or hard
      showGuestToastOnce();                      // block via showAuthWall('../')
      return;
    }
    await setupKorahDB(app, user.uid);           // Init Firestore
    await initSatAnalytics(app, user.uid);       // Page-specific init
    window.dispatchEvent(new CustomEvent('korahReady', { detail: { uid: user.uid } }));
    startAuthGuard(auth, '../index.html');       // 10s poll guard
  });
</script>
```

**Key points:**
- `setupKorahDB` initializes Firestore with **IndexedDB offline persistence** (`persistentLocalCache()`)
- Each page imports its own feature module (`initSatAnalytics`, `initStudyPlan`, etc.)
- `korahReady` event signals "data layer ready" — UI components listen for this
- `startAuthGuard` polls `auth.currentUser` every 10s, redirects on logout

### 2.2 Sidebar & Navigation
- `sidebar-loader.js` loads `app/sidebar-react.js` and its stylesheet into `#sidebar-root`
- The loader derives the site base from its own URL for the bundle and sidebar links
- Highlights active link by comparing `pathname`
- Alpine.js manages collapse/mobile state (shared via `x-data` on `<html>`)

### 2.3 Sidebar Tab Selector
- Four tabs: **SAT**, **ACT**, **AP**, **College Prep** in the sidebar under the Korah AI logo
- Alpine.js `activeTab` state on `<html>` `x-data` (default: `'sat'`)
- Tab-specific nav sections use `<template x-if>` to show/hide
- SAT tab: shows existing SAT Practice nav links
- ACT/AP tabs: link to their own coming soon pages (`/act/index.html`, `/ap/index.html`)
- College Prep tab: shows "Essays" nav link to `/college-prep/index.html`
- HOME section (Home, Ask Korah, Study) visible for all tabs
- Selector state is managed by the shared React sidebar
- Styles in `app/korah-chat.css` (`.sidebar-tab-selector`, `.sidebar-tab-pill`)

### 2.4 Home Page Tab Content
- `home.html` wraps content in `x-show="activeTab === 'sat'"` / `'college-prep'` / `'act'` / `'ap'`
- SAT tab: existing home content (stats, practice test, cards)
- College Prep tab: Essay Annotator card linking to `/college-prep/index.html`
- ACT/AP tabs: "Coming Soon" placeholder cards

### 2.5 Page Transitions
- `transitions/page-transitions.js` + CSS: fade/slide between pages
- `window.KorahTransitions.go(url)` used instead of `location.href`
- Prevents flash of unstyled content (`korah-page-ready` class)

---

## 3. Firebase & Firestore

### 3.1 Configuration
```js
const firebaseConfig = {
  apiKey: "AIzaSyDvabVNkVMfjKl1m3dQSlW06h-iomgcNJM",
  authDomain: "korah-app.firebaseapp.com",
  projectId: "korah-app",
  storageBucket: "korah-app.firebasestorage.app",
  messagingSenderId: "226169460321",
  appId: "1:226169460321:web:b166fc8260107c55dafc20"
};
```
Same config used across all pages.

### 3.2 Firestore Data Layer (`app/data/firestore-store.js`)
**Single source of truth** for all Firestore operations. Exposes `window.KorahDB`:

```js
window.KorahDB = {
  uid,
  // Conversations
  getConversation(id),
  setConversation(id, data),
  deleteConversation(id),
  onConversationsChange(callback),  // realtime
  fetchConversations(),
  // Study Items (flashcards, guides, tests)
  getStudyItem(id),
  setStudyItem(id, data),
  deleteStudyItem(id),
  onStudyItemsChange(callback),     // realtime (merges 3 collections)
  fetchStudyItems(),
  // SAT Explanations (global cache)
  getSatExplanation(questionId),
  setSatExplanation(questionId, data),
  // Migration & cleanup
  migrateFromLocalStorage(),
  clearAllData()
};
```

**Collections Structure:**
```
users/{uid}/
├── conversations/{conversationId}      // Chat sessions
├── flashcardSets/{setId}
├── studyGuides/{guideId}
├── practiceTests/{testId}
├── satProfile/main                     // Current/goal scores
├── satTotals/summary                   // XP, level, totals
├── satSkills/{skillCd}                 // Per-skill aggregates
├── satAttempts/{autoId}                // Append-only attempt log
├── satBookmarks/{questionId}
└── studyPlans/main                     # NEW: Study Planner
```

**Realtime Pattern (used everywhere):**
```js
function onConversationsChange(callback) {
  const q = query(convCol(), orderBy("updatedAt", "desc"));
  return onSnapshot(q, (snap) => {
    const result = {};
    snap.docs.forEach(d => { result[d.id] = d.data(); });
    callback(result);
  });
}
```

### 3.3 Data Conventions
- **All timestamps = ISO-8601 strings** (`new Date().toISOString()`) — never `serverTimestamp()`
- **Document IDs = UUID strings** (`crypto.randomUUID()`)
- **Merge writes** (`{ merge: true }`) to avoid overwriting
- **Batch writes** for atomic multi-document operations

---

## 4. AI System (`/api/r` Proxy)

### 4.1 Proxy Endpoint
- **URL**: `POST /api/r` (Vercel serverless function)
- **Model**: `gemini-2.5-flash` (default)
- **Format**: OpenAI-compatible `messages[]` array
- **Features**: `response_format: {type: "json_object"}`, image content parts, streaming (optional)

### 4.2 Client Wrappers

#### `sat/js/math-chat.js` — Desmos Math Chat
- **Three-phase pipeline**: classify → adapt → tutor
- Loads Desmos template skeletons, sends all in one prompt
- Streams response with typewriter effect
- Handles file attachments (images, PDFs) with downscaling

#### `study/js/study-api.js` — Study Content Generation
- Tries `/api/generate-study-item` first (dedicated backend)
- Falls back to `/api/r` (chat proxy)
- Supports: flashcards, study guides, practice tests
- Handles multimodal input (images, PDFs, text, URLs)

#### `sat/js/sat-analytics.js` — No direct AI calls
- Pure analytics: aggregates from `satAttempts`, `satSkills`

### 4.3 AI Call Pattern
```js
const res = await fetch("/api/r", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "gemini-2.5-flash",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: USER_CONTENT }  // string or multimodal array
    ],
    response_format: { type: "json_object" },  // for JSON mode
    temperature: 0.3
  })
});
const data = await res.json();
const content = data.choices?.[0]?.message?.content;
```

### 4.4 Image Handling
- Downscale to ≤1024px, JPEG quality 0.7 (stays under 4.5 MB limit)
- Convert to base64 data URL
- Send as `image_url` content part

---

## 5. Major Features

### 5.1 SAT Question Bank (`sat/index.html` + `sat/js/sat-bank.js`)
- Loads College Board questions from `sat-shared.js` catalog
- Filter by section (Math/English), domain, difficulty
- Question limit, randomized or sequential
- Launches `questions.html` player

### 5.2 Question Player (`sat/questions.html` + `sat/js/sat-player.js`)
- Renders MCQ (4 options) or SPR (text input)
- Desmos graph integration for math
- Timer, mark-for-review, elimination
- Records attempt → `sat-analytics.recordAttempt()`

### 5.3 Practice Rush (`sat/rush.html` + `sat/js/sat-rush.js`)
- Timed drill mode (configurable questions, time)
- Adaptive difficulty
- Streak tracking, XP rewards

### 5.4 Desmos Math Chat (`sat/math-chat.html` + `sat/js/math-chat.js`)
- Natural language math tutor
- Loads Desmos graphs from template library
- Three-phase: classify template → adapt to problem → explain
- Session persistence in Firestore (`conversations`)

### 5.5 SAT Dashboard (`sat/dashboard.html` + `sat/js/sat-analytics.js`)
- Real-time analytics from Firestore
- Score progress (current → goal)
- Domain breakdown, skill suggestions
- Activity trends, pacing, consistency heatmap
- Time breakdowns (section, activity, difficulty)

### 5.6 Study Module (`study/`)
- **Flashcards**: spaced repetition, Leitner-style
- **Study Guides**: markdown + KaTeX rendering
- **Practice Tests**: MCQ + open-ended, scoring
- **AI Generation**: prompt → content (flashcards/guides/tests)
- **Scanners**: OCR from images (client-side + AI)

### 5.7 General Chat (`chat.html` + `app/korah-chat.js`)
- Persistent conversations in Firestore
- Streaming responses with markdown/KaTeX
- File attachments, code blocks
- Session management (rename, delete, search)

### 5.8 College Prep - Essay Annotator (`college-prep/`)
- **Index page** (`college-prep/index.html`): Lists saved essays, "New Essay" button, card grid
- **Editor** (`college-prep/editor.html`): Setup wizard + two-column editor/review screen
- **Tiptap/ProseMirror** (`college-prep/js/editor.js`): Rich text editor with annotation decorations
- **AI Pipeline** (`college-prep/js/api.js`): Five `/api/r` calls (annotation, scoring, themes, focus note, selection feedback)
- **Anchoring** (`college-prep/js/annotations.js`): Exact string match anchoring, card positioning
- **Scoring** (`college-prep/js/scoring.js`): 6-dimension rubric (writing, detail, voice, reflection, curiosity, contribution)
- **Firestore** (`college-prep/js/store.js`): CRUD under `users/{uid}/essays`
- **School data** (`college-prep/data/schools.js`): School list and a `values` paragraph per school, read by `getSchoolValues()`. `data/schools.json` and `data/prompt-archetypes.json` are from the original plan and are not loaded by any page.
- **Local dev** (`college-prep/data/sample-essay.json`, `canned-feedback.json`): Placeholder data
- Three comment types only: Socratic, Diagnostic, Structural. Never generates replacement prose.
- Highlights are ProseMirror decorations (outside document text), survive typing automatically

### 5.9 ACT / AP Practice (Coming Soon)
- `act/index.html` and `ap/index.html`: Full Korah-layout pages with "Coming Soon" content
- Sidebar tab selector links to these pages when ACT/AP tabs are active

---

## 6. Styling System

### 6.1 CSS Variables (`korah.css`)
```css
:root {
  --bg: #06040f;      /* background */
  --sf: #0d0818;      /* surface */
  --sf2: #141020;     /* surface elevated */
  --bd: rgba(139,92,246,0.18);  /* border */
  --p4: #a78bfa;      /* purple primary */
  --p5: #c4b5fd;      /* purple light */
  --tx: #f8fafc;      /* text primary */
  --tx2: #94a3b8;     /* text secondary */
  --grn: #22c55e;     /* success */
  --red: #ef4444;     /* danger */
  --cu: rgba(139,92,246,0.12);  /* accent surface */
  --glow: rgba(139,92,246,0.4); /* glow shadow */
}
```
- Dark mode default, light mode via `[data-theme="light"]`
- No Tailwind utilities in custom CSS — uses variables

### 6.2 Component Patterns (Reused Across Pages)
| Pattern | Example Classes |
|---------|----------------|
| Card | `.panel-card`, `.section-card`, `.stat-card` |
| Button | `.sat-button`, `.sat-button-primary`, `.cta-primary`, `.cta-ghost` |
| Input | `.sat-field input`, `.create-input`, `.sat-filter-btn` |
| Badge | `.sat-chip`, `.sat-attempt-badge`, `.home-pill` |
| Progress | `.score-bar`, `.sat-progress-fill`, `.activity-ring` |
| Modal | `.delete-modal`, `.goal-modal`, `.settings-modal` |

### 6.3 SAT-Specific Styles (`sat/css/sat.css`)
- Section cards (English = purple gradient, Math = blue gradient)
- Domain/topic trees with checkboxes
- Question panel, answer choices, feedback
- Desmos container, calculator panel
- Reference panel (draggable overlay)

---

## 7. Shared Utilities

| File | Purpose |
|------|---------|
| `korah.js` | Theme init, transitions, global helpers |
| `sidebar-loader.js` | Dynamic sidebar injection |
| `auth-guard.js` | Auth polling guard |
| `app/timer-manager.js` | Practice timers (stopwatch, countdown) |
| `study/js/sidebar.js` | Study item history sidebar |
| `transitions/page-transitions.js` | Page fade/slide animations |

---

## 8. Data Flow Summary

```
User Action
    │
    ▼
UI (Alpine.js / vanilla JS)
    │
    ├──→ Firestore (via KorahDB) ───→ Real-time listeners ──→ UI updates
    │
    └──→ AI Proxy (/api/r) ───→ Gemini 2.5 Flash ───→ JSON response ──→ UI / Firestore
```

**Example: Creating a Study Plan**
1. Wizard collects intake → `KorahStudyPlan.createPlan(intake)`
2. Module calls `/api/r` with plan generation prompt
3. AI returns `{ feedback, sessions[] }`
4. Module writes to `users/{uid}/studyPlans/main`
5. `onSnapshot` fires → calendar view updates
6. iOS app receives same realtime update → sync complete

---

## 9. Adding a New Feature (Template)

### 9.1 Create Data Module
```
korah-bot/sat/js/my-feature.js
```
```js
export async function initMyFeature(app, uid) {
  const db = getFirestore(app);
  const ref = doc(db, `users/${uid}/myFeature`, "main");
  
  function listen(cb) { return onSnapshot(ref, snap => cb(snap.data())); }
  async function save(data) { await setDoc(ref, { ...data, updatedAt: new Date().toISOString() }, { merge: true }); }
  
  const api = { listen, save };
  window.KorahMyFeature = api;
  window.dispatchEvent(new CustomEvent("korahMyFeatureReady"));
  return api;
}
```

### 9.2 Create Page
```
korah-bot/sat/my-feature.html
```
- Copy module script from `dashboard.html`
- Import `initMyFeature` and call in `onAuthStateChanged`
- Use Alpine.js for UI state
- Listen for `korahMyFeatureReady` → attach listener

### 9.3 Add Sidebar Link
Update the shared React sidebar navigation:
```html
<a href="/sat/my-feature.html" class="sidebar-nav-link t-btn">
  <span class="material-icons-round">icon_name</span>
  <span class="nav-text">My Feature</span>
</a>
```

---

## 10. Deployment & Vercel

### 10.1 `vercel.json`
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/korah-bot/$1" }
  ],
  "functions": {
    "api/**/*.js": { "maxDuration": 30 }
  }
}
```
- Serves `korah-bot/` at root
- API routes in `korah-bot/api/` (not shown in file tree but exist)

### 10.2 API Routes (All Vercel Serverless Functions)
| Route | File | Purpose |
|-------|------|---------|
| `POST /api/r` | `api/r.js` | AI chat proxy (OpenAI-format → Gemini, supports images + streaming) |
| `POST /api/generate-study-item` | `api/generate-study-item.js` | Study content generation (flashcards, guides, tests) |
| `GET /api/sat/q` | `api/sat/q.js` | SAT question bank list (filtered by section/domain/difficulty) |
| `GET /api/sat/qi` | `api/sat/qi.js` | Single question detail (on-demand) |
| `GET /api/sat/s` | `api/sat/s.js` | SAT question bank stats (counts by domain/difficulty) |
| Shared: `api/_lib/rate-limit.js` | — | In-memory sliding-window rate limiter |
| Shared: `api/_lib/collegeboard.js` | — | College Board question bank client + cache |

---

## 11. Key Design Principles

1. **No build step** — plain ES modules, CDN deps, runs anywhere
2. **Firebase-first** — all persistence in Firestore, offline-enabled
3. **Realtime by default** — `onSnapshot` everywhere, no manual refresh
4. **iOS parity** — document shapes match exactly for cross-platform sync
5. **Alpine.js for reactivity** — lightweight, no virtual DOM
6. **CSS variables + component patterns** — consistent design, no Tailwind in custom CSS
7. **AI via proxy** — keys never in client, payloads validated server-side

---

## 12. Study Planner Integration Points

The Study Planner (`sat/js/study-plan.js` + `sat/study-plan.html`) follows all conventions:

| Aspect | Implementation |
|--------|----------------|
| Auth | Same module script pattern as `dashboard.html` |
| Firestore | `users/{uid}/studyPlans/main` (single doc) |
| Realtime | `onSnapshot` listener → three states |
| AI | Two `/api/r` calls (score extraction + plan generation) — requires Vercel deployment + `GEMINI_API_KEY` |
| Styling | Reuses `sat.css` / `korah.css` variables and patterns |
| Navigation | Added to the shared React sidebar under SAT Practice |
| Data types | ISO strings, UUIDs, flat sessions array, exact weekday keys |
| Date input | Three `<select>` dropdowns (Month/Day/Year), class `.sat-date-select` |
| Date shortcuts | Official College Board 2026–2027 dates, class `.sat-date-btn` |
| Math domains | Algebra, Problem-Solving and Data Analysis, Advanced Math, Geometry and Trigonometry |
| Step 2 validation | All 8 domain ratings required before Next |
| Step 4 button | "Create My Plan" inside card; "Next" hidden via `.wizard-hide` |
| Hours/week | `type="text" inputmode="numeric" maxlength="2"`, clamped 2–30, no spinners |

---

## 13. File Reference Quick Links

| Feature | Main Files |
|---------|------------|
| Auth & DB Init | `dashboard.html:587-634`, `app/data/firestore-store.js` |
| Sidebar | `app/sidebar-react.js`, `sidebar-loader.js` |
| SAT Analytics | `sat/js/sat-analytics.js`, `sat/dashboard.html` |
| Question Bank | `sat/index.html`, `sat/js/sat-bank.js`, `sat/js/sat-shared.js` |
| Question Player | `sat/questions.html`, `sat/js/sat-player.js` |
| Practice Rush | `sat/rush.html`, `sat/js/sat-rush.js` |
| Desmos Chat | `sat/math-chat.html`, `sat/js/math-chat.js` |
| Study Planner | `sat/study-plan.html`, `sat/js/study-plan.js` |
| Study Module | `study/new.html`, `study/item.html`, `study/js/study-api.js`, `study/js/sidebar.js` |
| General Chat | `chat.html`, `app/korah-chat.js` |
| AI Proxy Client | `study/js/study-api.js`, `sat/js/math-chat.js` |
| Styling | `korah.css`, `sat/css/sat.css` |
| Transitions | `transitions/page-transitions.js`, `transitions/page-transitions.css` |

---

## 14. Environment Notes

- **Local dev**: `python -m http.server 8000` or `npx serve korah-bot` — static file server only
- **Local dev limitation**: AI features (score extraction, plan generation, chat, study content) require the Vercel serverless backend — they will **not** work locally since `/api/r` is a serverless function, not a static route
- **Firebase**: Uses project `korah-app` (production)
- **API**: Vercel functions at `/api/*` (deployed with frontend). Requires `GEMINI_API_KEY` env var in Vercel project settings
- **No environment variables in client** — all config in HTML
- **Offline**: Firestore `persistentLocalCache()` enables full offline read/write for Firestore data