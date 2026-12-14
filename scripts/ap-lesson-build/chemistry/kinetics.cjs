const {seq,at,I,G,M,P}=require('../src/atlas/pen.cjs');
const {story,disk,ball,ink,label}=require('./lab.cjs');
function mechanism(k){
 const species=k===1?['S','C','P','C']:k===2?['A','B','I','C']:['A','B','P','Q'];
 function pair(start){
   const a=k===1?30:k===2?43:37,b=k===1?43:k===2?31:37;
   return [disk(150,126,134,115,'paper'),
    disk(89,125,a,a,start?'pool':'blush'),disk(211,125,b,b,k===1?'fern':start?'honey':'lilac'),
    label(89,112,species[start?0:2]),label(211,112,species[start?1:3]),
    ink(start?'M33 118 L42 125 L33 132 M267 118 L258 125 L267 132':'M45 68 L34 76 L49 79 M255 68 L266 76 L251 79',3,G)];
 }
 return story(k===1?'The catalyst returns':k===2?'The fast step can run both ways':'The intermediate is made, then used',
 [[species[0]+' + '+species[1],pair(true)],
 ['intermediate I',[disk(150,126,127,118,'paper'),disk(151,127,69,65,'lilac'),label(150,111,'I',I,26),
 k===2?ink('M70 65 Q154 -4 230 65 L227 46 M230 65 L211 61 M230 193 Q146 257 70 193 L89 199 M70 193 L74 212',3,G):ink('M98 56 Q152 17 210 64 M96 193 Q156 235 213 193',3,P)]],
 [k===2?'slow encounter':species[2]+' + '+species[3],pair(false)]]);
}
module.exports={'5.7':()=>[mechanism(0),mechanism(1)],'5.9':({art,cases})=>[mechanism(2),art.from(cases[1].scene,cases[1].label)]};

