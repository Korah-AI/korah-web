# AP Learn frontend structure

A map of the AP Learn frontend (issue #91) for anyone adding saving or content to it.
Everything here is on the `thanmaya/ap-learn` branch. No backend is connected yet.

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
    ap-learn.js                Study guides, Flashcards and Make your own tabs
    mcq-player.js              Questions, timer, results popup
    ap-exam.js                 Mock exam: parts, countdown, scoring, results
    player-ui.js               Answer rows and question navigator for both players
    ap-motion.js               Slides, fades and roll-open animations the pages share
    ap-time.js                 Turns seconds into "2 min 5 sec"
    ap-classes-store.js        SAVING: class picks and "how you learn" answers
    ap-sets-store.js           SAVING: flashcard sets and study guides students make
    ap-question-analytics.js   Already saves question answers to Firebase (not changed)
    mcq-bank.js                List of courses and units (not changed)

  data/<course-slug>/          CONTENT: one folder per course, for example ap-biology
    mcqs.json                  Questions (already there)
    study-guides.json          Suggested name, not made yet
    flashcards.json            Suggested name, not made yet
```

## Screens

| Screen | Link | File |
| --- | --- | --- |
| Hub, with My classes and All other classes | `ap/home.html` | `ap-home.js` |
| Class picker and "how you learn" questions | popup on the hub | `ap-home.js` |
| Questions tab | `ap/home.html#ap-biology` | `ap-home.js` |
| Study guides tab | `ap/home.html#ap-biology/guides` | `ap-learn.js` |
| Flashcards tab | `ap/home.html#ap-biology/flashcards` | `ap-learn.js` |
| Make your own tab | `ap/home.html#ap-biology/make` | `ap-learn.js` |
| Flashcard and study guide results | shown in the tab after studying | `ap-learn.js` |
| Mock exam | `ap/exam.html?exam=calc-ab-mock-1` | `ap-exam.js` |
| Question results | popup in `ap/mcq-player.html` | `mcq-player.js` |

## Saving (Ian)

Both store files save to localStorage for now. Each has one load and one save function
that return Promises, so the pages can keep calling them the same way with Firebase.

**`ap-classes-store.js`**: `loadApClasses()` and `saveApClasses({ courses, answers })`

```js
{
  version: 1,
  seen: true,                 // the first popup was already shown
  courses: ['ap-biology'],
  answers: { 'ap-biology': { feel: 'Getting there', how: 'Flashcards', goal: '5' } },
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

## Content (Kaden)

The Study guides and Flashcards tabs list every unit but have no Korah content yet. The
spot to add it is marked with a comment in `unitsView()` in `ap-learn.js`.

Each study guide or flashcard set needs:

- the course, using the slug from `mcq-bank.js`, such as `ap-biology`
- the unit number, starting at 1 for the first unit in `mcq-bank.js`
- a title
- for flashcards, a list of terms and definitions
- for study guides, a list of sections with a heading and text

Subunits (issue #89) are not in the frontend yet.

## Not built yet

- Learn group in the sidebar
- Cheatsheets and Lessons
- PDF and Word uploads (only .txt, .md, .csv and .tsv work)
