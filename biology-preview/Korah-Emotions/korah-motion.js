// Original articulated SVG rig for Korah. All poses loop on the same clock.
// Pass a unique prefix per instance so the fur shading never leaks between SVGs.
export const moods = ['Welcome','Explaining','Pointing','Thinking','Curious','Listening',
  'Surprised','Idea','Encouraging','Celebrating','Proud','Reading'];
export function korahFrame(mood,phase,id='korah') {
  const tau=2*Math.PI, a=phase*tau, s=Math.sin(a), c=Math.cos(a);
  const is=name=>mood===name;
  const happy=is('Celebrating')||is('Proud'), thoughtful=is('Thinking')||is('Reading');
  const hop=is('Celebrating') ? -15*(1-Math.cos(2*a))/2 : is('Surprised')?-9*Math.max(0,s):0;
  const tilt=is('Curious')?12*s:is('Listening')?-10+4*s:is('Welcome')?-5+3*s:is('Thinking')?5:2*s;
  const up=hop+3*s;
  const blink=1-.97*Math.max(0,1-Math.abs(phase-.76)*35);
  const dx=is('Pointing')?-6:thoughtful?4*Math.sin(a):is('Listening')?-4:2*s;
  const dy=is('Reading')?6:is('Thinking')||is('Idea')?-5:0;
  const outline='#321d67', violet='#9653ef', gold='#ffce50';
  const path=(d,fill='none',w=3.4,color=outline)=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${w}"/>`;
  const oval=(x,y,rx,ry,fill,line='none',width=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${line}" stroke-width="${width}"/>`;
  const group=(t,children)=>`<g transform="${t}">${children}</g>`;
  const star=(x,y,r)=>group(`translate(${x} ${y}) scale(${r})`,path('M0 -11 Q2 -1 9 0 Q2 1 0 11 Q-1 2 -9 0 Q-1 -1 0 -11Z',gold,1.6,'#ae6526'));
  const fur='M99 40 Q91 27 78 30 L85 41 Q56 34 50 54 L60 53 Q40 64 42 83 L48 80 Q33 100 40 120 L45 116 Q34 143 53 156 L53 149 Q62 165 79 165 L76 161 Q101 175 126 162 L123 167 Q144 165 151 148 L153 155 Q169 142 159 117 L165 120 Q170 99 154 79 L161 83 Q161 63 142 53 L151 54 Q140 34 116 41 L124 30 Q108 27 99 40Z';
  const foot=side=>group(`translate(${100+side*32} ${164+up*.55}) rotate(${side*(5-hop)})`,path('M-13 -11 Q-23 6 -15 12 Q-3 17 16 11 Q21 -3 10 -13Z','#7844d5')+path('M-7 10L-6 6M3 11L4 7','none',2));
  const eyes=side=>{
    const x=100+side*25;
    const brows=is('Surprised')||is('Curious')&&side<0?-8:0;
    const brow=path(`M-11 ${-23+brows} Q0 ${-31+brows} 11 ${-24+brows}`,'none',4);
    const iris=oval(0,0,18,21,'white',outline)+oval(dx,dy,12,15,outline)+oval(dx+4,dy-7,4.5,4.5,'white')+oval(dx-5,dy+5,2,2,'#d0b9ff');
    return group(`translate(${x} 94)`,brow+(happy?path('M-13 3Q0 -16 13 3','none',5):group('scale(1 '+blink+')',iris)));
  };
  function arm(side) {
    const left=side===-1;
    let x=100+side*60,y=140;
    if(is('Welcome')&&left){x=26+8*Math.sin(3*a);y=81+7*c}
    if(is('Pointing')&&left){x=25+4*s;y=87+3*c}
    if(is('Explaining')){x=100+side*70;y=110+side*15*s}
    if(is('Listening')&&left){x=42;y=92+3*s}
    if(is('Encouraging')&&left){x=36;y=111+6*s}
    if(is('Surprised')){x=100+side*46;y=111}
    if(is('Thinking')&&left){x=88;y=136+3*s}
    if(is('Reading')){x=100+side*37;y=156}
    if(is('Idea')&&!left){x=170;y=90+6*s}
    if(is('Celebrating')){x=100+side*72;y=75+12*Math.sin(a*2)}
    if(is('Proud')){x=100+side*35;y=140}
    const origin=100+side*49;
    const curve=`M${origin} 120 Q${origin+side*14} ${y+15} ${x} ${y}`;
    const palm=is('Pointing')&&left
     ?'M8 9 Q-7 12 -9 4 L-8 0 L-19 -5 Q-23 -12 -15 -12 L-2 -8 Q-1 -16 5 -12 L12 1 Z'
     :is('Encouraging')&&left?'M10 8 L-5 10 Q-16 0 -8 -5 L-2 -7 L-2 -16 Q4 -21 6 -9 L12 -1 Z'
     :'M-9 7 Q-17 -2 -10 -7 L-7 -6 Q-8 -15 -2 -12 L0 -8 Q3 -16 8 -9 L9 -4 Q16 -6 12 4 Q8 13 -3 11Z';
    return path(curve,'none',19)+path(curve,'none',12,violet)+group(`translate(${x} ${y}) rotate(${is('Welcome')&&left?28*Math.sin(3*a):0})`,path(palm,'#a766ff',3));
  }
  const mouth=is('Surprised')?oval(100,128,8,10+s,outline):thoughtful?path('M95 129 q7 -5 13 0','none',3):
    is('Listening')||is('Proud')?path('M91 124 Q100 135 110 124','none',4):
    group('translate(100 124) scale(1 '+(is('Explaining')?.7+.38*Math.sin(a*6):1)+')',
      path('M-15 -2 Q0 3 15 -2 C14 17 -13 19 -15 -2Z',outline,2)+path('M-8 9 Q0 3 8 9 Q0 15 -8 9Z','#ff82a5',0));
  let prop='';
  if(is('Reading')) prop=path('M100 148 Q74 133 57 140 L61 166 Q83 161 100 175 Q120 161 139 166 L143 140 Q122 133 100 148Z','#fffaf0')+path('M100 148V173 M68 148l20 5 M132 148l-20 5 M68 154l20 5 M132 154l-20 5','none',2,'#7948c4');
  if(is('Thinking'))prop=oval(148,48,3,3,'white',outline,2)+oval(157,36,5,5,'white',outline,2)+oval(172,22+3*s,10,9,'white',outline,2);
  if(is('Curious'))prop=group('translate(166 '+(42+5*s)+')',path('M-9 -4 C-12 -25 18 -19 7 -5 Q0 0 0 6 M0 14v1','none',6,'#8b5cf6'));
  if(is('Idea'))prop=group('translate(166 '+(39+4*s)+')',path('M-6 9 C-6 3 -15 2 -13 -10 Q0 -30 13 -10 C15 2 6 3 6 9Z',gold)+path('M-5 13h10 M-3 17h6 M-17 -14l-5 -4 M17 -14l5 -4 M0 -24v-4','none',3));
  if(happy || is('Encouraging'))prop+=star(28,48+4*s,1+.25*c)+star(163,42-7*s,.9+.25*s)+star(178,62,.54);
  if(is('Surprised'))prop+=path('M100 23 V9 M83 27 l-7 -11 M117 27 l7 -11','none',5,'#f19c31');
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Korah — ${mood}" stroke-linecap="round" stroke-linejoin="round">
  <defs><radialGradient id="${id}" cx=".43" cy=".34" r=".69"><stop stop-color="#c590ff"/><stop offset=".6" stop-color="#9755f5"/><stop offset="1" stop-color="#7235c9"/></radialGradient></defs>
  ${oval(100,180,56+hop,6,'#63369d22')+foot(-1)+foot(1)+group('translate(0 '+up+') rotate('+tilt+' 100 112)',
  path(fur,'url(#'+id+')',4)+path('M57 62 Q75 43 89 53 M91 36 l9 13 11 -12 M136 59 l9 6','none',4,'#d8adff')+
  path('M71 144 Q79 156 92 152 L98 157 L110 153 Q122 155 130 142','none',3,'#7739cc')+
  oval(61,119,9,4,'#f18ac6')+oval(139,119,9,4,'#f18ac6')+eyes(-1)+eyes(1)+mouth+prop+arm(-1)+arm(1))}</svg>`;
}

