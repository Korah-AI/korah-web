// Lesson progress in Firestore: users/{uid}/apLessons/{course}__{slug}
// { course, slug, beat, furthestBeat, beats, status: 'started'|'finished',
//   checks: { [beatId]: { attempts, outcome, at } }, updatedAt, finishedAt }
// Call after setupKorahDB so this reuses the app's Firestore instance.
import {
  getFirestore, doc, getDoc, setDoc, collection, getDocs, query, where, serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js';

export function lessonProgress(app, uid) {
  const db = getFirestore(app);
  const ref = (course, slug) => doc(db, `users/${uid}/apLessons`, `${course}__${slug}`);

  return {
    async get(course, slug) {
      const snap = await getDoc(ref(course, slug));
      return snap.exists() ? snap.data() : null;
    },
    async list(course) {
      const snap = await getDocs(query(collection(db, `users/${uid}/apLessons`), where('course', '==', course)));
      const out = {};
      snap.forEach(d => { const v = d.data(); out[v.slug] = v; });
      return out;
    },
    save(course, slug, patch) {
      return setDoc(ref(course, slug), { course, slug, ...patch, updatedAt: serverTimestamp() }, { merge: true });
    },
    serverTimestamp,
  };
}
