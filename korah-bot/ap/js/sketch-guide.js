// Keep a single guide across sections so it travels between topics.
export function createGuide(root) {
  const guide = document.createElement('div');
  guide.className='lb-guide';
  guide.setAttribute('aria-hidden','true');
  guide.innerHTML='<img alt="" src="'+new URL('../sketch/korah.png',import.meta.url)+'">';
  root.append(guide);
  let active, pointer;
  function hide() {
    active=null;
    pointer?.remove();
    guide.hidden=true;
  }
  hide();
  function position() {
    if(!active) return;
    const {section, target:{x,y,w}}=active;
    const m=section.svg.getScreenCTM();
    const rect=root.getBoundingClientRect();
    const left=x+w/2<580;
    // Move into clear space alongside the target only if the whole area is
    // unoccupied, including ink that has yet to appear.
    const edge=left ? x : x+w;
    const dir=left?1:-1;
    const candidate=edge-154*dir;
    const clear = candidate>45 && candidate<1155 && active.boxes.every(b=>
      b.y+b.height<y-40 || b.y>y+65 || b.x+b.width<candidate-50 || b.x>candidate+50);
    const gx=clear ? candidate : left?-45:1245;
    const gy=y+14;
    guide.style.left=(m.e+gx*m.a-rect.left)+'px';
    guide.style.top=(m.f+gy*m.d-rect.top)+'px';
    guide.style.width=(86*m.a)+'px';
    guide.style.setProperty('--face',left?-1:1);
    const end=left?x-10:x+w+10;
    const start=left?gx+34:gx-34;
    const bend=Math.min(34,Math.abs(end-start)*.15);
    const d=`M${start} ${gy-7} Q${(start+end)/2} ${y-bend} ${end} ${y} l${-dir*13} -10 M${end} ${y} l${-dir*15} 5`;
    pointer.setAttribute('d',d);
  }
  new ResizeObserver(position).observe(root);
  return {hide, point(section,target) {
    if(!target || active?.target===target) return;
    pointer?.remove();
    const boxes=Array.from(section.layer.children,g=>{
      const drawing=g.querySelector('.lb-writing');
      return (drawing || g).getBBox();
    });
    active={section,target,boxes};
    guide.hidden=false;
    pointer=document.createElementNS(section.svg.namespaceURI,'path');
    pointer.setAttribute('class','lb-pointer');
    pointer.setAttribute('pathLength','1');
    section.cueLayer.append(pointer);
    position();
  }};
}
