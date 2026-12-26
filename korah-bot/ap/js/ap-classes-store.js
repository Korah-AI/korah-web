// The student's chosen AP classes and their answers to the three setup
// questions, for the AP hub (ap-home.js). Saved in localStorage for now.
// To move this to Firebase, change only these two functions: they already
// return Promises, so callers do not change.
//
// Shape:
//   {
//     version: 1,
//     seen: true,                    // the first-run popup has been shown
//     courses: ['ap-biology', ...],  // course slugs from mcq-bank.js, in pick order
//     answers: { 'ap-biology': { feel: 'Getting there', how: 'Flashcards', goal: '5' } },
//     updatedAt: 1766400000000,      // ms since epoch
//   }
// Each entry in answers has all three keys; a class with no entry has not been answered.

const KEY = 'korah_ap_classes';
const EMPTY = { version: 1, seen: false, courses: [], answers: {}, updatedAt: 0 };

export async function loadApClasses() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (!d || typeof d !== 'object') return structuredClone(EMPTY);
    return {
      version: 1,
      seen: d.seen === true,
      courses: Array.isArray(d.courses) ? d.courses.filter(s => typeof s === 'string') : [],
      answers: d.answers && typeof d.answers === 'object' ? d.answers : {},
      updatedAt: Number(d.updatedAt) || 0,
    };
  } catch {
    return structuredClone(EMPTY);
  }
}

export async function saveApClasses({ courses, answers }) {
  const data = { version: 1, seen: true, courses, answers, updatedAt: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage blocked */ }
  return data;
}
