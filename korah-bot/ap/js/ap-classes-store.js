// The student's chosen AP classes and their answers to the two setup
// questions, for the AP hub (ap-home.js). Saved in localStorage for now.
// To move this to Firebase, change only these two functions: they already
// return Promises, so callers do not change.
//
// Shape:
//   {
//     version: 2,
//     seen: true,                    // the first-run popup has been shown
//     courses: ['ap-biology', ...],  // course slugs from mcq-bank.js, in pick order
//     answers: { 'ap-biology': { feel: ['Getting there'], how: ['Flashcards', 'Reading notes'] } },
//     updatedAt: 1766400000000,      // ms since epoch
//   }
// Each entry in answers has both keys, each a list of one or more choices; a class with no entry has not been answered.

const KEY = 'korah_ap_classes';
// Version 1 kept one text answer per question, plus a score goal.
const upgrade = answers => Object.fromEntries(Object.entries(answers).map(([slug, a]) => [slug, { feel: [a?.feel ?? []].flat(), how: [a?.how ?? []].flat() }]));
const EMPTY = { version: 2, seen: false, courses: [], answers: {}, updatedAt: 0 };

export async function loadApClasses() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (!d || typeof d !== 'object') return structuredClone(EMPTY);
    return {
      version: 2,
      seen: d.seen === true,
      courses: Array.isArray(d.courses) ? d.courses.filter(s => typeof s === 'string') : [],
      answers: d.answers && typeof d.answers === 'object' ? upgrade(d.answers) : {},
      updatedAt: Number(d.updatedAt) || 0,
    };
  } catch {
    return structuredClone(EMPTY);
  }
}

export async function saveApClasses({ courses, answers }) {
  const data = { version: 2, seen: true, courses, answers, updatedAt: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage blocked */ }
  return data;
}
