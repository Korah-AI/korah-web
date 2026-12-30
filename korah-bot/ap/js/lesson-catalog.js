// Lesson catalog for ap/lessons.html?course=<slug>. Lists a course's lessons
// from data/<course>/lessons/index.json, grouped by unit, with the student's
// progress when signed in. Guests can browse; opening a lesson needs an account.
import { getCourse, unitLabel } from './mcq-bank.js';
import { LESSON_COURSES as registered, LESSON_PILOTS } from './lesson-format.js';
const LESSON_COURSES = registered.filter(course=>!LESSON_PILOTS.includes(course));

const TONES = { math: 'blue', life: 'green' };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function renderCatalog({ progress = null, guest = false } = {}) {
  const asked = new URLSearchParams(location.search).get('course');
  const slug = asked && getCourse(asked) ? asked : LESSON_COURSES[0];
  const course = getCourse(slug);
  const tone = TONES[course.tone] || 'blue';
  const page = document.querySelector('.ap-page');
  page.style.setProperty('--acc', `var(--tone-${tone})`);
  page.style.setProperty('--acc-fill', `var(--fill-${tone})`);

  $('lcTitle').textContent = `${course.name} lessons`;
  $('lcTabs').innerHTML = LESSON_COURSES.map(s => {
    const c = getCourse(s);
    return `<a class="lc-tab${s === slug ? ' is-active' : ''}" href="?course=${s}">${esc(c.name)}</a>`;
  }).join('');
  if (!LESSON_COURSES.includes(slug)) {
    $('lcList').innerHTML = '<div class="lc-empty">No lessons for this course yet.</div>';
    return;
  }

  $('lcList').innerHTML = await lessonList(course, { progress, guest });
}

// The course's lessons with the student's progress on each: pct, and finished.
// Also used by the Lessons tab in ap-learn.js.
export async function loadLessons(course, progress = null) {
  const [index, done] = await Promise.all([
    fetch(`./data/${course.slug}/lessons/index.json`).then(r => (r.ok ? r.json() : null)).catch(() => null),
    progress ? progress.list(course.slug).catch(() => ({})) : {},
  ]);
  return (index?.lessons || []).map(l => {
    const p = done[l.slug], finished = p?.status === 'finished';
    return { ...l, started: !!p, finished, pct: finished ? 100 : p ? Math.round(((p.furthestBeat || 0) + 1) / l.beats * 100) : 0 };
  });
}

// The course's lessons as cards grouped by unit.
async function lessonList(course, { progress = null, guest = false } = {}) {
  const slug = course.slug;
  const lessons = await loadLessons(course, progress);
  if (!lessons.length) {
    return '<div class="lc-empty">No lessons for this course yet.</div>';
  }

  const units = [...new Set(lessons.map(l => l.unit))].sort((a, b) => a - b);
  let n = 0;
  return units.map(u => `
    <section class="lc-unit">
      <h2 class="lc-unit-head"><span class="material-icons-round">school</span>${esc(unitLabel(course, u))}</h2>
      <div class="lc-cards">${lessons.filter(l => l.unit === u).map(l => {
        const { pct } = l;
        const state = l.finished ? '<span class="lc-state is-finished">Finished</span>'
          : l.started ? `<span class="lc-state">${pct}%</span>` : '<span class="lc-state">Not started</span>';
        return `
          <a class="lc-card" style="animation-delay:${Math.min(n++, 8) * 30}ms" href="./lesson.html?course=${slug}&lesson=${l.slug}" ${guest ? 'data-requires-auth' : ''}>
            <span class="lc-topic">Topic ${esc(l.topic)}</span>
            <h3 class="lc-title">${esc(l.title)}</h3>
            <div class="lc-meta">
              <span><span class="material-icons-round">schedule</span>${l.minutes} min</span>
              <span><span class="material-icons-round">quiz</span>${l.checks} checks</span>
              <span><span class="material-icons-round">${l.voiced?'volume_up':'closed_caption'}</span>${l.voiced?'Tutor narration':'Captions'}</span>
            </div>
            <div class="lc-foot"><div class="lc-bar"><i style="width:${pct}%"></i></div>${state}</div>
          </a>`;
      }).join('')}</div>
    </section>`).join('');
}
