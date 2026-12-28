// Korah's own study guides and flashcards for a course, one entry per subunit.
// Reads data/<course>/study-guides.json and flashcards.json (shapes are in
// docs/ap-learn-structure.md). The subunit list comes from lessons/index.json.
// A file that is missing just means that content isn't written yet.
export const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const icon = name => `<span class="material-icons-round" aria-hidden="true">${name}</span>`;
// Text from the JSON files: **bold**, and math between \( and \).
export const rich = text => esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export function typeset(el) {
  if (el && window.renderMathInElement) window.renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false });
}

const loaded = {};
const read = url => fetch(url).then(r => r.ok ? r.json() : null).catch(() => null);
// Resolves to subunits in order: { unit, topic: '1.1', title, guide, decks, sample }.
// guide is null and decks is empty until they are written.
export function loadContent(slug) {
  return loaded[slug] ??= Promise.all(['lessons/index', 'study-guides', 'flashcards'].map(f => read(`./data/${slug}/${f}.json`))).then(([index, guides, decks]) => {
    const topics = {};
    const at = t => topics[t.topic] ??= { unit: t.unit, topic: t.topic, title: t.title, guide: null, decks: [] };
    (index?.lessons || []).forEach(at);
    (guides?.guides || []).forEach(g => { Object.assign(at(g), { title: g.title, guide: g, sample: !!guides.sample }); });
    (decks?.decks || []).forEach(d => { const t = at(d); t.decks.push(d); t.sample ||= !!decks.sample; });
    return Object.values(topics).sort((a, b) => a.unit - b.unit || a.topic.localeCompare(b.topic, 'en', { numeric: true }));
  });
}
