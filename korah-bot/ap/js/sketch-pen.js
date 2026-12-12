// Single-line pen strokes in a ten-unit writing grid. Baseline 10, descenders 13.
// The HTML under the ink supplies line breaks, accessible text and selection.
const letters = {
 a:'M6 5C1 1 -1 12 3 10Q5 9 6 4L6 10',
 b:'M1 0L1 10M1 8C4 0 10 6 4 10Q2 11 1 9',
 c:'M6 5C2 1 -2 13 6 9',
 d:'M6 5C1 1 -1 12 3 10Q5 9 6 5L7 0L6 10',
 e:'M1 7C9 7 6 2 3 4C0 6 0 12 6 9',
 f:'M5 1Q2 -2 2 5L1 12M0 5L5 4',
 g:'M6 5C2 1 -1 11 3 9Q5 8 6 4C6 10 6 15 1 12',
 h:'M1 0L1 10Q3 3 5 4Q7 4 6 10',
 i:'M2 4L1.5 10M2 1l.1 .2',
 j:'M3 4Q4 15 0 12M3 1l.1 .2',
 k:'M1 0L1 10M6 4L1 7L6 10',
 l:'M2 0Q1 8 1.5 10',
 m:'M1 4L1 10Q3 0 5 5L5 10Q7 1 9 5L9 10',
 n:'M1 4L1 10Q3 3 5 4Q7 4 6 10',
 o:'M4 4C0 3 0 11 4 10C7 10 8 4 4 4',
 p:'M1 4L1 13M1 6C5 0 10 8 2 9',
 q:'M6 5C2 1 -1 11 3 10Q5 9 6 4L6 13',
 r:'M1 4L1 10Q2 4 5 4',
 s:'M6 4C1 3 0 6 4 7S6 11 1 10',
 t:'M3 1Q1 12 5 9M0 5L5 4',
 u:'M1 4Q0 11 3 10Q5 9 6 4L6 10',
 v:'M1 4L3 10Q5 7 6 4',
 w:'M1 4L2 10L5 5L7 10L10 4',
 x:'M1 4L6 10M6 4L1 10',
 y:'M1 4Q1 14 6 4Q5 14 1 13',
 z:'M1 4H6L1 10L6 10',
 A:'M0 10L4 0L8 10M2 6H6', B:'M1 10L1 0C8 -1 9 4 1 5C10 4 9 11 1 10',
 C:'M8 1C0 -4 -3 14 8 9', D:'M1 10L1 0C10 0 10 10 1 10',
 E:'M7 0H1V10H7M1 5H6', F:'M1 10V0H7M1 5H6',
 G:'M8 1C0 -4 -3 14 8 9V5H5',H:'M1 0L1 10M8 0V10M1 5L8 5',
 I:'M1 0H5M3 0V10M1 10H5',J:'M2 0H7M6 0Q7 14 0 9',
 K:'M1 0V10M8 0L1 5L8 10',L:'M1 0V10H7',M:'M1 10V0L5 7L10 0V10',
 N:'M1 10V0L8 10V0',O:'M5 0C-1 -1 -1 11 5 10C10 10 11 0 5 0',
 P:'M1 10V0C10 -1 9 6 1 6',Q:'M5 0C-1 -1 -1 11 5 10C10 10 11 0 5 0M6 7L10 11',
 R:'M1 10V0C10 -1 9 6 1 5L8 10',S:'M7 1C2 -2 -2 3 4 5S8 12 1 9',
 T:'M0 0H8M4 0L4 10',U:'M1 0C0 14 9 14 8 0',V:'M0 0L4 10L8 0',
 W:'M0 0L2 10L6 3L9 10L12 0',X:'M1 0L8 10M8 0L1 10',Y:'M0 0L4 5L8 0M4 5V10',Z:'M1 0H8L1 10H8'
};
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
  const size = parseFloat(html.style.fontSize), unit = size * .069;
  const layer = document.createElementNS(ns,'g');
  layer.setAttribute('aria-hidden','true');
  layer.classList.add('lb-writing');
  g.append(layer);
  const ink = html.style.getPropertyValue('--c');
  const runs = [];
  let d = '', lastY;
  function flush() {
    if (d) runs.push(path(layer,d,ink,size*(e.weight>=700 || e.type==='label' ? .092 : .076)));
    d = '';
  }
  for (let i=0;i<text.length;i++) {
    const c=text[i];
    if (/\s/.test(c)) continue;
    const {x,y,w,h}=bounds(i,i+1);
    const base=y+h/2+size*.31;
    if (y!==lastY) flush();
    lastY=y;
    if (letters[c]) {
      const width = ({m:10,w:11,i:3,l:3,j:4,f:5,t:5,r:5,I:6,M:11,W:12,O:10,Q:10})[c] || (c<'a'?9:7);
      const dx=w/width, dy=unit*(1+.018*Math.sin(i*3));
      d+=letters[c].replace(/([MLQC])|(-?\d*\.?\d+) (-?\d*\.?\d+)|([HV])(-?\d+)|l\.1 \.2/g,(s,cmd,u,v,hv,n)=>{
        if(cmd) return cmd+' ';
        if(s.startsWith('l')) return 'l.1 .2 ';
        const X=u=>(x+dx*u).toFixed(1), Y=v=>(base+(v-10)*dy).toFixed(1);
        return hv ? hv+(hv==='H'?X(n):Y(n))+' ' : X(u)+' '+Y(v)+' ';
      });
    } else {
      flush();
      const symbol=document.createElementNS(ns,'text');
      symbol.setAttribute('x',x); symbol.setAttribute('y',base);
      symbol.setAttribute('fill',ink); symbol.style.fontSize=size+'px';
      symbol.textContent=c; layer.append(symbol); runs.push(symbol);
    }
  }
  flush();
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
  const lengths=runs.map(r=>r.localName==='path'?r.getTotalLength():size);
  const total=lengths.reduce((a,b)=>a+b,0);
  return {target, edge, set(p) {
    let distance = total*clamp(p/(underline ? .8 : 1));
    runs.forEach((r,i)=>{
      const q=clamp(distance/lengths[i]);
      r.style.visibility=q?'visible':'hidden';
      if(r.localName==='path')r.setAttribute('stroke-dashoffset',1-q);
      distance-=lengths[i];
    });
    if(underline) {
      underline.style.visibility=p>.8?'visible':'hidden';
      underline.setAttribute('stroke-dashoffset',1-clamp((p-.8)*5));
    }
  }};
}
