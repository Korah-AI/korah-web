// Korah's own study guides, flashcards and cheatsheets for a course, one entry per
// subunit. Reads data/<course>/study-guides.json, flashcards.json and cheatsheets.json
// (shapes are in docs/ap-learn-structure.md). The subunit list comes from lessons/index.json.
// A file that is missing just means that content isn't written yet.
export const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const icon = name => `<span class="material-icons-round" aria-hidden="true">${name}</span>`;
// Text from the JSON files: **bold**, and math between \( and \).
export const rich = text => esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export function typeset(el) {
  if (el && window.renderMathInElement) window.renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false });
}

// The parts of a study guide or cheatsheet.
// One line per block type. A new type of block only needs a new line here.
const list = (tag, items) => `<${tag}>${items.map(i => `<li>${rich(i)}</li>`).join('')}</${tag}>`;
const box = (type, name, iconName) => b => `<aside class="ap-guide-box is-${type}"><h4>${icon(iconName)}${name}</h4>${b.title ? `<p><b>${rich(b.title)}</b></p>` : ''}${blocks(b.blocks)}</aside>`;
const BLOCKS = {
  text: b => `<p>${rich(b.text)}</p>`,
  heading: b => `<h3>${rich(b.text)}</h3>`,
  list: b => list('ul', b.items),
  steps: b => list('ol', b.items),
  math: b => `<div class="ap-guide-math">\\[${esc(b.tex)}\\]</div>`,
  note: box('note', 'Note', 'sticky_note_2'),
  example: box('example', 'Example', 'info'),
  tip: box('tip', 'Tip', 'bolt'),
};
export const blocks = items => (items || []).map(b => BLOCKS[b.type]?.(b) || '').join('');

const loaded = {};
const read = url => fetch(url).then(r => r.ok ? r.json() : null).catch(() => null);
// Resolves to subunits in order: { unit, topic: '1.1', title, guide, decks, sheet, sample }.
// guide and sheet are null and decks is empty until they are written.
export function loadContent(slug) {
  return loaded[slug] ??= Promise.all(['lessons/index', 'study-guides', 'flashcards', 'cheatsheets'].map(f => read(`./data/${slug}/${f}.json`))).then(([index, guides, decks, sheets]) => {
    const topics = {};
    const at = t => topics[t.topic] ??= { unit: t.unit, topic: t.topic, title: t.title, guide: null, decks: [], sheet: null };
    (index?.lessons || []).forEach(at);
    (guides?.guides || []).forEach(g => { Object.assign(at(g), { title: g.title, guide: g, sample: !!guides.sample }); });
    (decks?.decks || []).forEach(d => { const t = at(d); t.decks.push(d); t.sample ||= !!decks.sample; });
    (sheets?.sheets || []).forEach(s => { const t = at(s); t.sheet = s; t.sample ||= !!sheets.sample; });
    return Object.values(topics).sort((a, b) => a.unit - b.unit || a.topic.localeCompare(b.topic, 'en', { numeric: true }));
  });
}
