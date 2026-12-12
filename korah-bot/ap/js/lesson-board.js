// The lesson board: one continuous surface that grows downward. Each beat
// draws into a section (an SVG 1200 units wide, as tall as its content);
// a beat with keep:true keeps drawing into the previous section. The player
// places check answers, explanations and Korah's replies between sections, so
// the whole lesson reads top to bottom like a long whiteboard.
// KaTeX is loaded globally by the page.

const NS = 'http://www.w3.org/2000/svg';
const W = 1200;
const PAD = 36;
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Escapes text and renders \( ... \) and \[ ... \] math with KaTeX; **bold** too.
export function renderRich(str) {
  const parts = String(str).split(/(\\\(.+?\\\)|\\\[.+?\\\])/s);
  return parts.map((p, i) => {
    if (i % 2) {
      const display = p.startsWith('\\[');
      try { return window.katex.renderToString(p.slice(2, -2), { throwOnError: false, displayMode: display }); } catch { return esc(p); }
    }
    return esc(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  }).join('');
}

const colorVar = c => `var(--lb-${c || 'ink'})`;
const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
};

function strokeAttrs(e, width = 4) {
  return { fill: 'none', stroke: colorVar(e.color), 'stroke-width': e.width || width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 };
}

function arrowHead(x1, y1, x2, y2, color, g) {
  const a = Math.atan2(y2 - y1, x2 - x1), s = 16;
  const p = [[x2, y2], [x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)], [x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)]];
  return el('polygon', { points: p.map(q => q.join(',')).join(' '), fill: colorVar(color), opacity: 0 }, g);
}

// Builds one element. Returns { g, set(p) } where set draws it to progress p in [0, 1].
function build(e, layer) {
  const g = el('g', { class: 'lb-el' }, layer);
  const strokes = [], heads = [], fills = [];
  let html = null, grow = null;
  switch (e.type) {
    case 'line': case 'arrow': {
      strokes.push(el('line', { x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, ...strokeAttrs(e) }, g));
      if (e.type === 'arrow') heads.push(arrowHead(e.x1, e.y1, e.x2, e.y2, e.color, g));
      break;
    }
    case 'rect': {
      const r = el('rect', { x: e.x, y: e.y, width: e.w, height: e.h, rx: e.r ?? 10, ...strokeAttrs(e, 3) }, g);
      strokes.push(r);
      if (e.fill) fills.push([r, e.fill]);
      break;
    }
    case 'ellipse': {
      const r = el('ellipse', { cx: e.cx, cy: e.cy, rx: e.rx, ry: e.ry, ...strokeAttrs(e, 3) }, g);
      strokes.push(r);
      if (e.fill) fills.push([r, e.fill]);
      break;
    }
    case 'path': {
      const p = el('path', { d: e.d, ...strokeAttrs(e, e.soft ? 2 : 4) }, g);
      strokes.push(p);
      if (e.fill) fills.push([p, e.fill]);
      break;
    }
    case 'axes': {
      const a = { ...e, color: e.color || 'muted' };
      strokes.push(el('line', { x1: e.x, y1: e.originY, x2: e.x + e.w, y2: e.originY, ...strokeAttrs(a, 2.5) }, g));
      strokes.push(el('line', { x1: e.originX, y1: e.y + e.h, x2: e.originX, y2: e.y, ...strokeAttrs(a, 2.5) }, g));
      heads.push(arrowHead(e.x, e.originY, e.x + e.w + 4, e.originY, 'muted', g), arrowHead(e.originX, e.y + e.h, e.originX, e.y - 4, 'muted', g));
      for (const t of e.xticks || []) {
        strokes.push(el('line', { x1: t.at, y1: e.originY - 6, x2: t.at, y2: e.originY + 6, ...strokeAttrs(a, 2) }, g));
        const tx = el('text', { x: t.at, y: e.originY + 30, 'text-anchor': 'middle', class: 'lb-tick', opacity: 0 }, g);
        tx.textContent = t.label; heads.push(tx);
      }
      for (const t of e.yticks || []) {
        strokes.push(el('line', { x1: e.originX - 6, y1: t.at, x2: e.originX + 6, y2: t.at, ...strokeAttrs(a, 2) }, g));
        const tx = el('text', { x: e.originX - 14, y: t.at + 7, 'text-anchor': 'end', class: 'lb-tick', opacity: 0 }, g);
        tx.textContent = t.label; heads.push(tx);
      }
      if (e.xlabel) { const t = el('text', { x: e.x + e.w + 10, y: e.originY + 8, class: 'lb-axis-label', opacity: 0 }, g); t.textContent = e.xlabel; heads.push(t); }
      if (e.ylabel) { const t = el('text', { x: e.originX, y: e.y - 16, 'text-anchor': 'middle', class: 'lb-axis-label', opacity: 0 }, g); t.textContent = e.ylabel; heads.push(t); }
      break;
    }
    case 'dot': {
      grow = el('circle', { cx: e.x, cy: e.y, r: 0, fill: e.open ? 'var(--lb-paper)' : colorVar(e.color), stroke: colorVar(e.color), 'stroke-width': 3 }, g);
      el('circle', { cx: e.x, cy: e.y, r: 10, fill: 'none', stroke: 'none' }, g); // keeps the bbox honest at r = 0
      break;
    }
    case 'text': case 'label': case 'formula': {
      const width = e.w || (e.anchor === 'middle' ? 1100 : W - e.x - 16);
      const fo = el('foreignObject', { x: e.anchor === 'middle' ? e.x - width / 2 : e.x, y: e.y, width, height: 400, class: 'lb-fo' }, g);
      html = document.createElement('div');
      html.className = `lb-html lb-${e.type}` + (e.anchor === 'middle' ? ' is-center' : '');
      html.style.setProperty('--c', colorVar(e.color));
      html.style.fontSize = (e.size || (e.type === 'label' ? 26 : e.type === 'formula' ? 34 : 28)) + 'px';
      if (e.weight) html.style.fontWeight = e.weight;
      const inner = document.createElement('span');
      if (e.type === 'formula') {
        try { inner.innerHTML = window.katex.renderToString('\\displaystyle ' + e.latex, { throwOnError: false, displayMode: false }); } catch { inner.textContent = e.latex; }
      } else inner.innerHTML = renderRich(e.text);
      html.appendChild(inner);
      fo.appendChild(html);
      // Size the box to its content so the section is only as tall as it needs to be.
      fo.setAttribute('height', Math.ceil(html.offsetHeight || (e.size || 30) * 1.6) + 8);
      break;
    }
  }
  const set = p => {
    if (reduceMotion()) p = p > 0 ? 1 : 0;
    for (const s of strokes) s.setAttribute('stroke-dashoffset', 1 - p);
    for (const h of heads) h.setAttribute('opacity', p >= 0.95 ? 1 : 0);
    for (const [n, c] of fills) {
      n.setAttribute('fill', colorVar(c));
      n.setAttribute('fill-opacity', Math.max(0, (p - 0.6) / 0.4) * (e.soft ? 0.22 : 0.18));
    }
    if (grow) grow.setAttribute('r', 8 * Math.min(1, p * 1.3));
    if (html) {
      html.style.opacity = p > 0 ? 1 : 0;
      html.style.clipPath = p >= 1 ? 'none' : `inset(-30% ${100 - p * 100}% -30% -5%)`;
    }
  };
  set(0);
  return { g, set };
}

export function createBoard(root) {
  const all = new Map(); // element id -> { b, section }, latest wins

  // A new section inserted after `after` (or at the end of the board).
  function newSection(after = null) {
    const svg = el('svg', { class: 'lb-section', viewBox: `0 0 ${W} ${PAD * 2}`, role: 'img' });
    if (after) after.after(svg); else root.appendChild(svg);
    const layer = el('g', {}, svg);
    const cueLayer = el('g', {}, svg);
    return { svg, layer, cueLayer, items: new Map() };
  }

  function fit(section) {
    const bb = section.layer.getBBox();
    const y = (bb.height ? bb.y : 0) - PAD, h = Math.max(bb.height, 1) + PAD * 2;
    section.svg.setAttribute('viewBox', `0 ${y} ${W} ${h}`);
    section.svg.style.aspectRatio = `${W} / ${h}`;
  }

  // Adds one beat part's elements to a section, undrawn. Returns its playback handle.
  function addPart(section, draws, partCues) {
    const items = draws.map(d => {
      const b = build(d.el, section.layer);
      section.items.set(d.id, b);
      all.set(d.id, { b, section });
      return { d, b, started: false };
    });
    fit(section);
    const fired = new Set();

    return {
      section,
      // t in ms along the part; starts: word start times; end: part duration.
      // onDraw(g) fires as each element starts drawing, so the page can follow it.
      update(t, starts, end, onDraw) {
        for (const it of items) {
          const a = starts[it.d.atWord] ?? 0, z = it.d.untilWord < starts.length ? starts[it.d.untilWord] : end;
          const p = Math.max(0, Math.min(1, (t - a) / Math.max(1, z - a)));
          it.b.set(p);
          if (p > 0 && !it.started) { it.started = true; onDraw?.(it.b.g); }
        }
        (partCues || []).forEach((c, i) => {
          if (fired.has(i) || t < (starts[c.atWord] ?? 0)) return;
          fired.add(i);
          const hit = section.items.has(c.point) ? { b: section.items.get(c.point), section } : all.get(c.point);
          if (!hit) return;
          const bb = hit.b.g.getBBox(), pad = 12;
          const ring = el('rect', { x: bb.x - pad, y: bb.y - pad, width: bb.width + pad * 2, height: bb.height + pad * 2, rx: 14, class: 'lb-cue' }, hit.section.cueLayer);
          setTimeout(() => ring.remove(), 1800);
          onDraw?.(hit.b.g);
        });
      },
      finish() { for (const it of items) { it.b.set(1); it.started = true; } },
      reset() { for (const it of items) { it.b.set(0); it.started = false; } fired.clear(); },
    };
  }

  return { newSection, addPart };
}

// A writing pad for open checks: orange ink, sent to the grader as a PNG.
export function createPad(svg, height = 420) {
  svg.setAttribute('viewBox', `0 0 ${W} ${height}`);
  svg.style.aspectRatio = `${W} / ${height}`;
  const ink = el('g', {}, svg);
  let strokes = [], live = null, locked = false;
  const point = ev => {
    const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [Math.round(q.x), Math.round(q.y)];
  };
  svg.addEventListener('pointerdown', ev => {
    if (locked) return;
    svg.setPointerCapture(ev.pointerId);
    live = { pts: [point(ev)], node: el('polyline', { class: 'lb-ink-line' }, ink) };
    live.node.setAttribute('points', live.pts.join(' '));
  });
  svg.addEventListener('pointermove', ev => {
    if (!live) return;
    live.pts.push(point(ev));
    live.node.setAttribute('points', live.pts.join(' '));
  });
  const end = () => { if (live && live.pts.length > 1) strokes.push(live.pts); live = null; };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);

  return {
    lock(on) { locked = on; },
    clear() { strokes = []; ink.innerHTML = ''; },
    hasInk: () => strokes.length > 0,
    // The ink alone, black on white, for the grader.
    toPng() {
      const c = document.createElement('canvas'), s = 0.75;
      c.width = W * s; c.height = height * s;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const pts of strokes) {
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s)));
        ctx.stroke();
      }
      return c.toDataURL('image/png');
    },
  };
}
