// Flashcard sets and study guides a student makes on the AP course page
// (ap-learn.js). Saved in localStorage for now. To move this to Firebase,
// change only these two functions: they already return Promises.
//
// Shape: an array of
//   { id, course: 'ap-biology', unit: 0, type: 'cards' | 'guide', title, text, learned, seconds, updatedAt }
// unit is 1-based as in mcq-bank.js; 0 means the whole course. text is what the
// student typed or uploaded; ap-learn.js turns it into cards or sections. learned
// is when they knew every card or finished the guide (ms since epoch), 0 if not yet.
// seconds is the total time they have studied the set.

const KEY = 'korah_ap_sets';

export async function loadApSets() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.filter(s => s && s.id && s.course && typeof s.title === 'string' && typeof s.text === 'string') : [];
  } catch {
    return [];
  }
}

// Resolves to false when the browser refused to save (storage full or blocked).
export async function saveApSets(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; }
}

// Progress on Korah's own study guides and flashcards, by id:
//   { 'ap-biology/guide/1.1': { learned, seconds }, 'ap-biology/cards/<deck id>': { learned, seconds } }
const DONE_KEY = 'korah_ap_done';
export async function loadApDone() {
  try { return JSON.parse(localStorage.getItem(DONE_KEY)) || {}; } catch { return {}; }
}
// Changes one entry and keeps the rest. Resolves to false when the browser refused to save.
export async function saveApDone(id, fields) {
  const all = await loadApDone();
  all[id] = { ...all[id], ...fields };
  try { localStorage.setItem(DONE_KEY, JSON.stringify(all)); return true; } catch { return false; }
}
