import { handwriting } from './sketch-pen.js';
import { LESSON_COURSES } from './lesson-format.js';
import { createGuide } from './sketch-guide.js';

export async function prepareBoard(root,lesson) {
  const sketch = LESSON_COURSES.includes(lesson.course);
  root.classList.toggle('lb-sketch',sketch);
  await document.fonts.load('28px "Round Marker"').catch(()=>{});
}

// The lesson board: one continuous surface that grows downward. Each beat
// draws into a section (an SVG 1200 units wide, as tall as its content);
// a beat with keep:true keeps drawing into the previous section. The player
// places check answers, explanations and Korah's replies between sections, so
// the whole lesson reads top to bottom like a long whiteboard.
// KaTeX is loaded globally by the page.

const NS = 'http://www.w3.org/2000/svg';
const W = 1200;
const PAD = 36;
const paints = {fern:'#bce4c2',lilac:'#e4ccf8',violet:'#bb94ec',paper:'#fffdf7',coral:'#ef9087',blush:'#ffd5cb',pool:'#b6def2',shell:'#394054',honey:'#edb363',bronze:'#c58647',eye:'#162132'};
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
function build(e, layer, question) {
  const g = el('g', { class: 'lb-el' }, layer);
  const sketch = !!layer.closest('.lb-sketch');
  let writing, arrowTip;
  const strokes = [], heads = [], fills = [];
  let html = null, grow = null;
  switch (e.type) {
    case 'line': case 'arrow': {
      if (sketch && e.type==='arrow') {
        e={...e,color:'teal'};
        const {x1,y1,x2,y2}=e;
        const dx=x2-x1, dy=y2-y1;
        const k=Math.min(.19,30/Math.max(1,Math.hypot(dx,dy)));
        const a=(x1+x2)/2+dy*k, b=(y1+y2)/2-dx*k;
        strokes.push(el('path',{d:`M${x1} ${y1} Q${a} ${b} ${x2} ${y2}`,...strokeAttrs(e,3)},g));
        const angle=Math.atan2(y2-b,x2-a);
        const wing=t=>[x2-14*Math.cos(angle+t),y2-14*Math.sin(angle+t)].join(' ');
        arrowTip=el('path',{d:'M'+wing(.5)+' L'+x2+' '+y2+' L'+wing(-.5),...strokeAttrs(e,3)},g);
        break;
      }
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
      if(sketch && e.fill && e.rx===e.ry) r.setAttribute('stroke','var(--lb-ink)');
      strokes.push(r);
      if (e.fill) fills.push([r, e.fill]);
      break;
    }
    case 'path': {
      const p = el('path', { d: e.d, ...strokeAttrs(e, e.soft ? 2 : 4) }, g);
      if(sketch && e.highlight) p.setAttribute('stroke','var(--lb-paper)');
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
      if(sketch) {
        if (e.type==='text' || (e.type==='label' && e.text.length>5)) {
          const ink = {pink:'#9b287d',red:'#993161',amber:'#75399d',blue:'#4734ac',green:'#6233ad',teal:'#6634b7'};
          html.style.setProperty('--c',ink[e.color] || colorVar(e.color));
        }
        if (/^[OH]$/.test(e.text)) html.style.setProperty('--c','var(--lb-ink)');
      }
      if(question && e.type!=='formula') {
        html.classList.add('lb-prompt');
        const ratio=(width-6)*g.getScreenCTM().a/inner.getBoundingClientRect().width;
        if(ratio<1) html.style.fontSize=parseFloat(html.style.fontSize)*ratio+'px';
      } else if(e.type!=='formula') writing=handwriting(html,g,e);
      if(sketch && !writing) {
        inner.style.display='inline-block';
        html=inner;
      }
      // Size the box to its content so the section is only as tall as it needs to be.
      fo.setAttribute('height', Math.ceil(fo.firstChild.offsetHeight || (e.size || 30) * 1.6) + 8);
      break;
    }
  }
  // The wash follows the outline as a moving swath of ink.
  const washes=[];
  if(sketch) for(const [shape,color] of fills) {
    const box=shape.getBBox();
    const clip=el('clipPath',{id:'wash-'+(++washId)},g);
    const brush=el('rect',{x:box.x-1,y:box.y-1,height:box.height+2,width:0},clip);
    const wash=shape.cloneNode(false);
    wash.removeAttribute('stroke-dasharray');
    wash.setAttribute('stroke','none');
    wash.setAttribute('clip-path','url(#'+clip.id+')');
    const pastel = e.type==='ellipse' && e.rx===e.ry && ({blue:'#c5e6fc',red:'#ffd5cb',green:'#caedda'})[color];
    wash.setAttribute('fill',paints[e.paint] || pastel || colorVar(color));
    wash.setAttribute('fill-opacity',paints[e.paint] || pastel ? 1 : .15);
    g.insertBefore(wash,shape);
    // Keep the same animated clip as the ink wash. Physical models get
    // directional light. Quantitative regions use constant-density hatching.
    if (Math.min(box.width,box.height)>12 && e.paint!=='paper') {
      const id='detail-'+(++washId);
      const model=paints[e.paint] || pastel;
      const defs=el('defs',{},g);
      if(model) {
        const grad=el('linearGradient',{id,x1:'20%',y1:'0%',x2:'68%',y2:'100%'},defs);
        for(const [offset,c,a] of [[0,'white',.55],[.25,'white',.09],[.63,'white',0],[.91,'#36235d',.17],[1,'#36235d',.06]])
          el('stop',{offset,'stop-color':c,'stop-opacity':a},grad);
      } else {
        const pat=el('pattern',{id,width:13,height:13,patternUnits:'userSpaceOnUse'},defs);
        el('path',{d:'M-1 14 L14 -1',stroke:colorVar(color),'stroke-width':1.45,opacity:.28},pat);
      }
      const detail=wash.cloneNode(false);
      detail.setAttribute('fill','url(#'+id+')');
      detail.setAttribute('fill-opacity',1);
      g.insertBefore(detail,shape);
    }
    washes.push({brush,width:box.width+2});
  }
  let previous;
  const set = p => {
    if (reduceMotion()) p = p > 0 ? 1 : 0;
    if(previous===p) return;
    previous=p;
    if(sketch) {
      g.style.visibility=p?'visible':'hidden';
      if(arrowTip) {
        arrowTip.style.visibility=p>.8?'visible':'hidden';
        arrowTip.setAttribute('stroke-dashoffset',Math.min(1,(1-p)*5));
      }
      for(const {brush,width} of washes) brush.setAttribute('width',width*Math.max(0,(p-.7)/.3));
    }

    for (const s of strokes) s.setAttribute('stroke-dashoffset', 1 - Math.min(1,p/(arrowTip ? .8 : washes.length ? .73 : 1)));
    for (const h of heads) h.setAttribute('opacity', p >= 0.95 ? 1 : 0);
    if(!sketch) for (const [n, c] of fills) {
      n.setAttribute('fill', colorVar(c));
      n.setAttribute('fill-opacity', Math.max(0, (p - 0.6) / 0.4) * (e.soft ? 0.22 : 0.18));
    }
    if (grow) grow.setAttribute('r', 8 * Math.min(1, p * 1.3));
    if(writing) writing.set(p);
    else if (html) {
      html.style.opacity = p > 0 ? 1 : 0;
      html.style.clipPath = p >= 1 ? 'none' : `inset(-30% ${100 - p * 100}% -30% -5%)`;
    }
  };
  set(0);
  return { g, set, target:writing?.target, edge:writing?.edge };
}

let washId=0;
export function createBoard(root, pause) {
  const sketch=root.classList.contains('lb-sketch');
  const guide=sketch ? createGuide(root) : null;
  const all = new Map(); // element id -> { b, section }, latest wins

  function enlarge(svg) {
    if (root.dataset.tool && root.dataset.tool!=='select') return;
    pause?.();
    const dialog=document.createElement('dialog');
    dialog.className='lb-zoom';
    dialog.setAttribute('aria-label','Enlarged lesson drawing');
    const close=document.createElement('button');
    close.textContent='Close drawing';
    close.type='button';
    close.onclick=()=>dialog.close();
    const viewport=document.createElement('div');
    viewport.className='lp-board lb-sketch';
    const copy=svg.cloneNode(true);
    copy.removeAttribute('tabindex');
    copy.querySelector('.lb-pointer')?.remove();
    // The diagram is a snapshot. Give the cloned fill masks private IDs.
    for(const clip of copy.querySelectorAll('clipPath')) {
      for(const node of copy.querySelectorAll('[clip-path="url(#'+clip.id+')"]')) node.setAttribute('clip-path','url(#zoom-'+clip.id+')');
      clip.id='zoom-'+clip.id;
    }
    viewport.append(copy);
    dialog.append(close,viewport);
    document.body.append(dialog);
    dialog.onclose=()=>dialog.remove();
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.showModal();
    viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;
  }

  // A new section inserted after `after` (or at the end of the board).
  function newSection(after = null) {
    const svg = el('svg', { class: 'lb-section', viewBox: `0 0 ${W} ${PAD * 2}`, role: 'img' });
    if(sketch && pause) {
      svg.setAttribute('tabindex','0');
      svg.setAttribute('role','button');
      svg.setAttribute('aria-label','Enlarge this drawing');
      svg.addEventListener('click',()=>enlarge(svg));
      svg.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' ') {e.preventDefault(); e.stopPropagation(); enlarge(svg);}
      });
    }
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
  function addPart(section, draws, partCues, question=false) {
    const items = draws.map(d => {
      const b = build(d.el, section.layer, question);
      section.items.set(d.id, b);
      all.set(d.id, { b, section });
      return { d, b, started: false };
    });
    fit(section);
    if(sketch) {
      // Diagrams can name an explicit focus. On a question or a hook without
      // a vocabulary term, point at the question itself.
      for (const {b,d} of items) if(d.el.focus) {
        const box=b.g.getBBox();
        b.target=b.edge || {x:box.x,y:box.y+box.height/2,w:box.width};
      }
      const question=items.find(({d,b})=>b.edge && d.el.text?.endsWith('?'));
      if(question) question.b.target=question.b.edge;
      if(!items.some(it=>it.b.target)) {
        const summary=items.findLast(({b})=>b.edge?.w>145);
        if(summary) summary.b.target=summary.b.edge;
      }
      const groups=new Map();
      for(const item of items) {
        const key=item.d.atWord;
        if(!groups.has(key)) groups.set(key,[]);
        groups.get(key).push(item);
      }
      for(const group of groups.values()) group.forEach((item,k)=>{
        item.delay=k/(group.length+.6);
        item.span=Math.min(1-item.delay,1.6/(group.length+.6));
      });
    }
    const fired = new Set();

    return {
      section,
      // t in ms along the part; starts: word start times; end: part duration.
      // onDraw(g) fires as each element starts drawing, so the page can follow it.
      update(t, starts, end, onDraw) {
        for (const it of items) {
          const a = starts[it.d.atWord] ?? 0, z = it.d.untilWord < starts.length ? starts[it.d.untilWord] : end;
          const p = Math.max(0, Math.min(1, (t - a) / Math.max(1, z - a)));
          const progress=sketch ? Math.min(1,Math.max(0,(p-it.delay)/it.span)) : p;
          it.b.set(progress);
          if(sketch && progress>=.8 && !it.pointed && it.b.target && !reduceMotion()) {
            it.pointed=true;
            guide.point(section,it.b.target);
          }
          if (progress > 0 && !it.started) { it.started = true; onDraw?.(it.b.g); }
        }
        (partCues || []).forEach((c, i) => {
          if (fired.has(i) || t < (starts[c.atWord] ?? 0)) return;
          fired.add(i);
          const hit = section.items.has(c.point) ? { b: section.items.get(c.point), section } : all.get(c.point);
          if (!hit) return;
          const bb = hit.b.g.getBBox(), pad = 12;
          if (guide && !reduceMotion()) guide.point(hit.section, hit.b.edge || {
            x:bb.x, y:bb.y+bb.height/2, w:bb.width
          });
          const ring = el('rect', { x: bb.x - pad, y: bb.y - pad, width: bb.width + pad * 2, height: bb.height + pad * 2, rx: 14, class: 'lb-cue' }, hit.section.cueLayer);
          setTimeout(() => ring.remove(), 1800);
          onDraw?.(hit.b.g);
        });
      },
      finish() { for (const it of items) { it.b.set(1); it.started = true; } },
      reset() { guide?.hide(); for (const it of items) { it.pointed=false; it.b.set(0); it.started = false; } fired.clear(); },
    };
  }

  return { newSection, addPart, react:(section,name)=>guide?.react(section,name) };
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
