// The student's own ink on the lesson board: a layer over the whole board, driven
// by the toolbar on the left. Tools: select (use the lesson normally), hand (drag
// to scroll), text, pen, line and eraser, plus undo, redo and clear.
// Marks are stored in board units (the board is 1000 wide), so they stay on the
// drawing they were made on when the window is resized.

const NS = 'http://www.w3.org/2000/svg';
const W = 1000;
const ERASE_RADIUS = 14;

export function createInk(boardEl, toolsEl, scroller) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'lb-ink');
  svg.setAttribute('aria-hidden', 'true');
  boardEl.appendChild(svg);

  let items = [], undoStack = [], redoStack = [], tool = 'select', live = null;

  // ── Geometry ──────────────────────────────────────────────────────────────
  const fit = () => {
    const w = boardEl.clientWidth || 1;
    svg.setAttribute('viewBox', `0 0 ${W} ${Math.max(1, Math.round((boardEl.clientHeight * W) / w))}`);
  };
  new ResizeObserver(fit).observe(boardEl);
  fit();
  const point = ev => {
    const r = boardEl.getBoundingClientRect();
    return [Math.round(((ev.clientX - r.left) / r.width) * W * 10) / 10, Math.round(((ev.clientY - r.top) / r.width) * W * 10) / 10];
  };
  const near = (p, q, r) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= r;
  const nearSegment = (p, a, b, r) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy || 1;
    const k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len));
    return near(p, [a[0] + k * dx, a[1] + k * dy], r);
  };

  // ── Drawing ───────────────────────────────────────────────────────────────
  const node = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  function shape(it) {
    if (it.kind === 'pen') return node('polyline', { class: 'lb-ink-line', points: it.pts.join(' ') });
    if (it.kind === 'line') return node('line', { class: 'lb-ink-line', x1: it.a[0], y1: it.a[1], x2: it.b[0], y2: it.b[1] });
    const t = node('text', { class: 'lb-ink-text', x: it.at[0], y: it.at[1] });
    t.textContent = it.text;
    return t;
  }
  function render() {
    fit();
    svg.replaceChildren(...items.map(it => (it.el = shape(it))));
    paintTools();
  }

  // Every change goes through here, so undo restores the exact list before it.
  function commit(next) {
    undoStack.push(items);
    redoStack = [];
    items = next;
    render();
  }

  function hits(it, p) {
    if (it.kind === 'pen') return it.pts.some((q, k) => k && nearSegment(p, it.pts[k - 1], q, ERASE_RADIUS));
    if (it.kind === 'line') return nearSegment(p, it.a, it.b, ERASE_RADIUS);
    const b = it.el.getBBox();
    return p[0] >= b.x - 6 && p[0] <= b.x + b.width + 6 && p[1] >= b.y - 6 && p[1] <= b.y + b.height + 6;
  }

  // ── Text: a small input where the student clicked ─────────────────────────
  function placeText(p) {
    const scale = boardEl.getBoundingClientRect().width / W;
    const input = document.createElement('input');
    input.className = 'lb-ink-input';
    input.placeholder = 'Type, then Enter';
    input.style.left = `${p[0] * scale}px`;
    input.style.top = `${p[1] * scale - 18}px`;
    boardEl.appendChild(input);
    input.focus();
    let done = false;
    const close = keep => {
      if (done) return;
      done = true;
      const text = input.value.trim();
      input.remove();
      if (keep && text) commit([...items, { kind: 'text', at: p, text }]);
    };
    input.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Enter') close(true);
      if (e.key === 'Escape') close(false);
    });
    input.addEventListener('blur', () => close(true));
  }

  // ── Pointer handling on the ink layer ─────────────────────────────────────
  svg.addEventListener('pointerdown', ev => {
    if (tool === 'select' || ev.button > 0) return;
    ev.preventDefault();
    const p = point(ev);
    if (tool === 'text') { placeText(p); return; }
    svg.setPointerCapture(ev.pointerId);
    if (tool === 'hand') live = { kind: 'hand', y: ev.clientY, top: scroller.scrollTop };
    else if (tool === 'pen') live = { kind: 'pen', pts: [p], el: node('polyline', { class: 'lb-ink-line', points: p.join(',') }) };
    else if (tool === 'line') live = { kind: 'line', a: p, b: p, el: node('line', { class: 'lb-ink-line', x1: p[0], y1: p[1], x2: p[0], y2: p[1] }) };
    else if (tool === 'eraser') { live = { kind: 'eraser', before: items }; erase(p); }
    if (live?.el) svg.appendChild(live.el);
  });
  svg.addEventListener('pointermove', ev => {
    if (!live) return;
    const p = point(ev);
    if (live.kind === 'hand') scroller.scrollTop = live.top - (ev.clientY - live.y);
    else if (live.kind === 'pen') { live.pts.push(p); live.el.setAttribute('points', live.pts.join(' ')); }
    else if (live.kind === 'line') { live.b = p; live.el.setAttribute('x2', p[0]); live.el.setAttribute('y2', p[1]); }
    else if (live.kind === 'eraser') erase(p);
  });
  const end = () => {
    if (!live) return;
    const l = live;
    live = null;
    if (l.kind === 'pen' && l.pts.length > 1) commit([...items, { kind: 'pen', pts: l.pts }]);
    else if (l.kind === 'line' && !near(l.a, l.b, 3)) commit([...items, { kind: 'line', a: l.a, b: l.b }]);
    else {
      if (l.kind === 'eraser' && items !== l.before) { undoStack.push(l.before); redoStack = []; }
      render();
    }
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);

  // Erasing a whole drag is one step to undo: it edits items directly, and the
  // list from before the drag is recorded when the drag ends.
  function erase(p) {
    const keep = items.filter(it => !hits(it, p));
    if (keep.length === items.length) return;
    items = keep;
    svg.replaceChildren(...items.map(it => (it.el = shape(it))));
  }

  // ── Toolbar ───────────────────────────────────────────────────────────────
  function setTool(next) {
    tool = next;
    boardEl.dataset.tool = next;
    paintTools();
  }
  function step(from, to) {
    if (!from.length) return;
    to.push(items);
    items = from.pop();
    render();
  }
  const undo = () => step(undoStack, redoStack);
  const redo = () => step(redoStack, undoStack);
  function paintTools() {
    toolsEl.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === tool));
    toolsEl.querySelector('[data-act="undo"]').disabled = !undoStack.length;
    toolsEl.querySelector('[data-act="redo"]').disabled = !redoStack.length;
    toolsEl.querySelector('[data-act="clear"]').disabled = !items.length;
  }
  toolsEl.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.tool) setTool(b.dataset.tool);
    else if (b.dataset.act === 'undo') undo();
    else if (b.dataset.act === 'redo') redo();
    else if (b.dataset.act === 'clear') commit([]);
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest?.('textarea, input, [contenteditable]')) return;
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
    else if (mod && k === 'y') { e.preventDefault(); redo(); }
    else if (e.key === 'Escape' && tool !== 'select') setTool('select');
  });
  setTool('select');
}
