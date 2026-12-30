# AP Learn frontend structure

A map of the AP Learn frontend (issue #91) for anyone adding saving or content to it.
No backend is connected yet.

## Files

```
korah-bot/ap/
  home.html                    AP hub and course page
  mcq-player.html              Question player and its results popup
  exam.html                    Timed mock exam, in the same player

  css/
    ap.css                     Hub, class picker, tabs, flashcards, study guides
    mcq.css                    Question player and its results popup
    player.css                 Player colors and layout, shared by mcq-player.html and exam.html
    exam.css                   Mock exam start and results pages

  js/
    ap-home.js                 Hub, class picker popup, course page tabs
    ap-learn.js                Study guides, Lessons, Flashcards, Cheatsheets and Make your own tabs
    ap-guide.js                Study guide page, chapter list and Ask Korah panel
    ap-learn-content.js        CONTENT: loads the guides, decks and cheatsheets for a course
    mcq-player.js              Questions, timer, results popup
    ap-exam.js                 Mock exam: parts, countdown, scoring, results
    player-ui.js               Answer rows and question navigator for both players
    ap-motion.js               Slides, fades and roll-open animations the pages share
    ap-time.js                 Turns seconds into "2 min 5 sec"
    ap-classes-store.js        SAVING: class picks and "how you learn" answers
    ap-sets-store.js           SAVING: sets students make, and progress on Korah's content
    ap-question-analytics.js   Already saves question answers to Firebase (not changed)
    mcq-bank.js                List of courses and units (not changed)

  data/<course-slug>/          CONTENT: one folder per course, for example ap-biology
    mcqs.json                  Questions (already there)
    question-subunits.json     Which subunit each question belongs to
    study-guides.json          Study guides (only a sample in ap-calculus-ab so far)
    flashcards.json            Flashcard decks (only a sample in ap-calculus-ab so far)
    cheatsheets.json           Cheatsheets (only a sample in ap-calculus-ab so far)
    lessons/index.json         Subunit names come from here (already there for most courses)
```

## Screens

| Screen | Link | File |
| --- | --- | --- |
| Hub, with the analytics strip and My AP subjects | `ap/home.html` | `ap-home.js` |
| Class picker and "how you learn" questions | popup on the hub | `ap-home.js` |
| All resources tab | `ap/home.html#ap-biology` | `ap-home.js` |
| Question bank tab | `ap/home.html#ap-biology/questions` | `ap-home.js` |
| Practice tests tab | `ap/home.html#ap-biology/tests` | `ap-home.js` |
| Free response tab | `ap/home.html#ap-biology/frqs` | `ap-home.js` |
| Study guides tab | `ap/home.html#ap-biology/guides` | `ap-learn.js` |
| Lessons tab | `ap/home.html#ap-biology/lessons` | `ap-learn.js` |
| Flashcards tab | `ap/home.html#ap-biology/flashcards` | `ap-learn.js` |
| Study guide page | `ap/home.html#ap-calculus-ab/guides/1.1` | `ap-guide.js` |
| Cheatsheets tab, and each cheatsheet in its own section | `ap/home.html#ap-biology/cheatsheets` | `ap-learn.js` |
| Class list, for all resources or one option | `ap/home.html#subjects`, `#questions`, `#guides`, `#lessons`, `#flashcards` or `#cheatsheets` | `ap-home.js` |
| Make your own tab | `ap/home.html#ap-biology/make` | `ap-learn.js` |
| Flashcard and study guide results | shown in the tab after studying | `ap-learn.js` |
| Mock exam | `ap/exam.html?exam=calc-ab-mock-1` | `ap-exam.js` |
| Question results | popup in `ap/mcq-player.html` | `mcq-player.js` |

Study guides, Flashcards, Cheatsheets and Make your own are locked until #124 is done. They show
blurred under a "Coming soon!" note, and study guide links open the locked tab. To open one, take
its name out of `SOON` in `ap-home.js`. Lessons are open.

## Saving (Ian)

Both store files save to localStorage for now. Each has one load and one save function
that return Promises, so the pages can keep calling them the same way with Firebase.

**`ap-classes-store.js`**: `loadApClasses()` and `saveApClasses({ courses, answers })`

```js
{
  version: 2,
  seen: true,                 // the first popup was already shown
  courses: ['ap-biology'],
  answers: { 'ap-biology': { feel: ['Getting there'], how: ['Flashcards', 'Reading notes'] } },
  updatedAt: 1766400000000
}
```

**`ap-sets-store.js`**: `loadApSets()` and `saveApSets(list)`. It saves the whole list each time.

```js
[{
  id: '1766400000000-ab12cd',
  course: 'ap-biology',
  unit: 1,                    // 0 means the whole course
  type: 'cards',              // or 'guide'
  title: 'Unit 1 review',
  text: 'mitosis - cell division',
  learned: 0,                 // time it was learned, 0 if not yet
  seconds: 120,               // total time studied
  updatedAt: 1766400000000
}]
```

- The pages load this data right away, before sign-in finishes. A Firebase version has to
  wait for the signed-in user first. Guests have no account, so they still need localStorage.
- Checked questions already save right or wrong and time spent for signed-in users, in
  `ap-question-analytics.js`. The results popup itself is not saved.

**`ap-sets-store.js`** also has `loadApDone()` and `saveApDone(id, fields)` for progress on
Korah's own content. Seconds are only counted for flashcards.

```js
{
  'ap-calculus-ab/guide/1.1': { learned: 1766400000000 },
  'ap-calculus-ab/cards/1.1-words': { learned: 1766400000000, seconds: 45 }
}
```

## Content (Kaden)

A new study guide or deck is a new entry in the course's JSON file, never a new page.
`data/ap-calculus-ab/` has a sample of each file to copy. This shape is a first version,
so say so if something should change before writing a lot of content.

**`study-guides.json`**: one entry per subunit.

```json
{
  "version": 1,
  "course": "ap-calculus-ab",
  "guides": [{
    "unit": 1,
    "topic": "1.2",
    "title": "What a limit means",
    "sections": [{
      "title": "The idea of a limit",
      "blocks": [
        { "type": "text", "text": "A **limit** is the number \\(f(x)\\) gets close to." },
        { "type": "heading", "text": "Step by step" },
        { "type": "list", "items": ["Bullet one", "Bullet two"] },
        { "type": "steps", "items": ["Numbered one", "Numbered two"] },
        { "type": "math", "tex": "\\lim_{x \\to c} f(x) = L" },
        { "type": "note", "blocks": [{ "type": "text", "text": "Any blocks can go in a box." }] },
        { "type": "example", "title": "Optional title", "blocks": [] },
        { "type": "tip", "blocks": [] }
      ]
    }]
  }]
}
```

**`flashcards.json`**: a subunit can have as many decks as it needs.

```json
{
  "version": 1,
  "course": "ap-calculus-ab",
  "decks": [{
    "id": "1.2-words",
    "unit": 1,
    "topic": "1.2",
    "title": "Limit words and symbols",
    "cards": [{ "front": "Limit", "back": "The number a function gets close to" }]
  }]
}
```

**`cheatsheets.json`**: one entry per subunit, in a `sheets` list. It uses the same `unit`,
`topic`, `title` and `sections` as a study guide. Keep it to about four short sections so it
fits on the small preview.

- `unit` starts at 1 for the first unit in `mcq-bank.js`. `topic` matches `lessons/index.json`.
- Deck ids must be different within a course and never change, since progress is saved by id.
- Text can use `**bold**` and math between `\\(` and `\\)`.
- `"sample": true` at the top of a file shows a Sample label. Leave it out of real content.
- Subunits with nothing written yet say "Coming soon".

## Not built yet

- Subunits for AP Psychology and AP U.S. History (no `lessons/index.json` yet)
- PDF and Word uploads (only .txt, .md, .csv and .tsv work)
