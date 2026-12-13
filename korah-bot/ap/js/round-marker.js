import { markerGlyphs } from './round-marker-glyphs.js';

const marks = {
  '?':['M1 2C2 -1 8 -1 7 3Q7 4 4 6V7M4 10L4 10.2',9],
  ':':['M2 5L2 5.2M2 10L2 10.2',4],
  ',':['M2 9L1 12',4], '’':['M2 0L1 2',4], '′':['M2 0L1 3',4],
  '3':['M1 1C7 -2 9 4 3 5C9 4 8 12 1 9',9],
  '·':['M2 6L2 6.2',5]
};

// Preserve selectable heading text and rotate repeated letters within the heading.
export function roundMarker(label, seed) {
  const text=label.textContent.trim();
  if (!text || [...text].some(c=>!(/\s/.test(c)||markerGlyphs[c]||marks[c]))) return;
  const seen=new Map();
  let delay=0;
  const words=text.split(/\s+/).map(word=>{
    let width=1, paths='';
    for(const c of word) {
      const index=seen.get(c)??((seed+c.charCodeAt(0)*3)%5);
      seen.set(c,(index+1)%5);
      const g=markerGlyphs[c]?.[index] || {d:marks[c][0],advance:marks[c][1],weight:1};
      paths+='<path transform="translate('+width+' 0)" pathLength="1" style="animation-delay:'+delay+'ms" stroke-width="'+g.weight+'" d="'+g.d+'"/>';
      width+=g.advance;
      delay+=Math.min(44,1100/text.length);
    }
    return '<svg aria-hidden="true" width="'+((width+1)/10)+'em" height="1.65em" viewBox="0 -1.5 '+(width+1)+' 16.5">'+paths+'</svg>';
  });
  const original=document.createElement('span');
  original.textContent=text;
  label.replaceChildren(original);
  label.classList.add('lb-marker');
  label.insertAdjacentHTML('beforeend',words.join(''));
}
