import { markerGlyphs } from './round-marker-glyphs.js';
import { markerSymbols } from './round-marker-symbols.js';
const drawings={...markerGlyphs,...markerSymbols};

const ns = 'http://www.w3.org/2000/svg';
const clamp = n => Math.min(1, Math.max(0,n));
function path(parent,d,color,width) {
  const node = document.createElementNS(ns,'path');
  for (const [k,v] of Object.entries({d,fill:'none',stroke:color,'stroke-width':width,
    'stroke-linecap':'round','stroke-linejoin':'round',pathLength:1,'stroke-dasharray':'1 1'})) node.setAttribute(k,v);
  parent.append(node);
  return node;
}
const terms = /hydrogen bonds?|polar covalent bonds?|surface tension|specific heat|heat of vaporization|cohesion|adhesion|polarity|carbon|nitrogen|phosphorus|sulfur|dehydration synthesis|hydrolysis|monomers?|polymers?|cellulose|starch|glycogen|glycosidic bonds?|carbohydrates?|phospholipids?|triglycerides?|unsaturated|saturated|hydrophobic|hydrophilic|nucleotides?|antiparallel|phosphodiester bonds?|DNA|RNA|amino acids?|peptide bonds?|denaturation|primary structure|secondary structure|tertiary structure|quaternary structure/i;

export function handwriting(html,g,e) {
  const span = html.firstChild, text = span.textContent;
  // Leave math typesetting and rich spans intact.
  if (!text || span.childElementCount) return null;
  const range = document.createRange(), m = g.getScreenCTM().inverse();
  function bounds(i,j) {
    range.setStart(span.firstChild,i); range.setEnd(span.firstChild,j);
    const r = range.getBoundingClientRect(), a = new DOMPoint(r.left,r.top).matrixTransform(m);
    return {x:a.x,y:a.y,w:r.width*m.a,h:r.height*m.d};
  }
  // Leave room for stroke caps at the edge of a diagram. Shrink only
  // crowded labels and lines that can avoid wrapping with a small reduction.
  const requested=parseFloat(html.style.fontSize);
  const available=html.getBoundingClientRect().width*m.a;
  if(available>0) {
    html.style.whiteSpace='nowrap';
    const natural=bounds(0,text.length).w;
    const fit=(available-4)/natural;
    html.style.whiteSpace='';
    if(fit<1 && (e.type==='label' || fit>=.84)) {
      html.style.fontSize=Math.max(requested*.78,requested*fit)+'px';
    }
  }
  const size = parseFloat(html.style.fontSize), unit = size * .069;
  const height = Math.min(unit, Math.max(size*.059, bounds(0,text.length).w /
    Array.from(text,c=>drawings[c]?.[0].advance ?? 5).reduce((a,b)=>a+b,0)*1.1));
  const layer = document.createElementNS(ns,'g');
  layer.setAttribute('aria-hidden','true');
  layer.classList.add('lb-writing');
  g.append(layer);
  const ink = html.style.getPropertyValue('--c');
  const runs = [];
  // Fit the plate's natural spacing to each measured word. The HTML keeps
  // wrapping, symbol positions and underline endpoints aligned with the ink.
  const seen=new Map();
  const seed=Math.abs(Math.round(e.x+e.y));
  for (const token of text.matchAll(/[a-zA-Z]+|[^a-zA-Z\s]/gu)) {
    const word=token[0];
    const {x,y,w,h}=bounds(token.index,token.index+word.length);
    const base=y+h/2+height*4.5;
    if (!drawings[word[0]]) {
      const symbol=document.createElementNS(ns,'text');
      symbol.setAttribute('x',x); symbol.setAttribute('y',base);
      symbol.setAttribute('fill',ink); symbol.style.fontSize=size+'px';
      symbol.textContent=word; layer.append(symbol); runs.push(symbol);
      continue;
    }
    const glyphs=Array.from(word,c=>{
      const index=seen.get(c)??((seed+c.charCodeAt(0)*3)%5);
      seen.set(c,(index+1)%5);
      return drawings[c][index%drawings[c].length];
    });
    const width=glyphs.reduce((sum,glyph)=>sum+glyph.advance,0);
    const dx=w/width;
    let left=x;
    for (const glyph of glyphs) {
      const weight=glyph.weight*(e.weight>=700 || e.type==='label' ? 1.13 : 1);
      const stroke=path(layer,glyph.d,ink,weight);
      stroke.setAttribute('transform',`translate(${left} ${base-10*height}) scale(${dx} ${height})`);
      runs.push(stroke);
      left+=dx*glyph.advance;
    }
  }
  const match = text.match(terms);
  const line = bounds(0,text.length);
  const edge = {x:line.x,w:line.w,y:line.y+size*.64};
  let target=null, underline=null;
  if (match && (e.type==='text'||size>=24) && !text.endsWith('?')) {
    const b=bounds(match.index,match.index+match[0].length);
    if(b.h<size*1.9) {
      const y=b.y+b.h/2+size*.52;
      underline=path(layer,`M${b.x} ${y} q${b.w/2} -3 ${b.w} -1`,'var(--lb-teal)',2.7);
      target={...edge,y:y-size*.55};
    }
  }
  span.style.color='transparent';
  const lengths=runs.map(r=>r.localName==='path'?r.getTotalLength()*height:size);
  const progress=new Array(runs.length);
  const total=lengths.reduce((a,b)=>a+b,0);
  return {target, edge, set(p) {
    let distance = total*clamp(p/(underline ? .8 : 1));
    runs.forEach((r,i)=>{
      const q=clamp(distance/lengths[i]);
      distance-=lengths[i];
      if(progress[i]===q) return;
      progress[i]=q;
      r.style.visibility=q?'visible':'hidden';
      if(r.localName==='path')r.setAttribute('stroke-dashoffset',1-q);
    });
    if(underline) {
      underline.style.visibility=p>.8?'visible':'hidden';
      underline.setAttribute('stroke-dashoffset',1-clamp((p-.8)*5));
    }
  }};
}
