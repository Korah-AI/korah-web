const fs=require('fs'),path=require('path');
const icons=require('./psy-art.cjs');
const {row,mc,fr,teach,txt,arc,p,I,M,B,P,V,seq}=require('./physics-one.cjs');
function at(art,x,y,k){
 return art.flat(Infinity).map(el=>({...el,d:el.d.replace(/([MLCQHVZ])([^MLCQHVZmlcqhvz]*)|([mlcqhvz])([^MLCQHVZmlcqhvz]*)/g,(_,abs,nums,rel,delta)=>{
  let n=0;
  return (abs||rel)+(abs?nums:delta).replace(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi,v=>{
   const offset=rel?0:abs==='H'?x:abs==='V'?y:n++%2?y:x;
   return Number((offset+k*Number(v)).toFixed(1))+' ';
  });
 })}));
}
const all=fs.readFileSync(path.join(__dirname,'psy.txt'),'utf8').trim().split(/\r?\n/).filter(Boolean).map(line=>{
 const [topic,title,code,episode,term,why,foil,contrast,method,measure,counts,limit]=line.split('|');
 if(!limit)throw Error(topic);
 const slug=topic.replace('.','-')+'-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
 return {topic,title,code,episode,term,why,foil,contrast,method,measure,counts,limit,slug};
});
function build(i){
 const {topic,title,code,episode,term,why,foil,contrast,method,measure,counts,limit,slug}=all[i];
 const [left,right,u,v]=counts.split(':'),gap=+v-u,abs=Math.abs(gap);
 const experiment=/randomly assign/.test(method);
 const [a,b,c]=code.split(' ').map(k=>k.split(':'));
 const part=([icon,name],x)=>[...at(icons[icon],x,175,.93),txt(x,298,name.replaceAll('_',' '),V,23)];
 const bar=(x,n,c)=>[p('M'+x+' 375v-'+n*3+'h126v'+n*3+'Z',c,c),txt(x+63,330-n*3,n+'%',c,25)];
 const tag=gap>0?'higher':'lower',rank=gap>0?right:left;
 const intro=i?'Last time we used '+all[i-1].term+' to interpret an observation. Keep that habit of separating what you see from what you infer.':'Picture two students who respond differently to the same classroom. How could we study that difference without jumping to a conclusion?';
 const other=all.slice(i+1).concat(all.slice(0,i)).filter(l=>l.term!==foil&&l.term!==term).slice(0,2);
 const endpoint=experiment?'Random assignment helps isolate the effect of the assigned condition. Check whether the procedure differed in any other way.':'This comparison lacks random assignment. Other variables might account for the observed difference.';
 const amount=abs+' percentage points';
 const results=right+' was '+amount+' '+tag+' than '+left+'.';
 const report='In our fictional sample, '+results+' '+endpoint+' '+limit;
 return {topic,unit:+topic[0],slug,title,objectives:[{code:topic,statement:'Distinguish '+term+' from '+foil+' and evaluate a study of '+measure+'.'}],beats:[
 row('opening','hook','What would you notice?',[intro,title],[episode,'What could explain this?']),
 teach('mechanism','example','Follow the evidence',[episode,part(a,227)],['Watch for the link between '+a[1].replaceAll('_',' ')+' and '+b[1].replaceAll('_',' ')+'.',part(b,600),arc(365,160,450,160)],[why,part(c,973),arc(741,160,826,160)],['The name for that idea is '+term+'.',txt(600,387,term,V,29)],['Now try explaining why it fits.',p('M445 441 Q600 436 755 441',V)]),
 row('pair','idea','Which feature matters?',[why,term],[contrast,foil]),
 mc('identify','Identify the concept',episode+' Which concept best explains the highlighted feature?',[a[1].replaceAll('_',' ')+'   →   '+c[1].replaceAll('_',' '),'Choose the closest explanation.'],[[term],[foil,contrast],...other.map(x=>[x.term,'That fits a different observation. '+x.episode])],'Yes, the important clue points to '+term+'. '+why,term),
 row('trap','mistake','Check your inference',['If the two labels still feel close, try finding one detail that would point to '+foil+'.','Alternative   •   '+foil],[contrast,'Which evidence would change?']),
 row('study','idea','Design a study',['Here is a fictional classroom dataset. '+method,'Illustrative data only'],['The outcome is the percentage meeting this definition. '+measure+'.','Measure   •   '+measure]),
 teach('graph','example','Compare two groups',['Use the same scale for both groups. We will compare percentages, so the vertical scale runs from zero to one hundred.',p('M300 75 V375 H930',I),p(seq(5,j=>'M290 '+(75+j*60)+' H315').join(' '),M,null,1),seq(6,j=>txt(254,62+60*j,100-j*20,M,20)),txt(605,12,measure,V,24)],
 ['For the first group we observe '+u+' percent. Mark the height before you compare.',bar(389,u,B),txt(452,398,left,B)],
 ['The second group records '+v+' percent. Follow the top of that bar to the same scale.',bar(681,v,P),txt(744,398,right,P),arc(928,330-v*3,816,375-v*3)],
 [results,txt(600,477,amount,V,28)],['That is the size of the gap.',p('M451 531 Q601 525 749 531',V)]),
 row('work','example','Calculate the gap',['Take the higher percentage first. This gives the size of the difference regardless of order.',Math.max(+u,+v)+' − '+Math.min(+u,+v)+' = '+abs],['Name the group with the higher result. Here it is '+rank+'.',rank+'   •   higher result'],[endpoint,experiment?'Random assignment':'Observed groups']),
 mc('evidence','Interpret the data','Which statement accurately reports this sample?',[left+'   '+u+'%     /     '+right+'   '+v+'%','Compare in percentage points.'],[[rank+' leads by '+amount],[(gap>0?left:right)+' leads by '+amount,'Compare which bar reaches farther up the common scale.'],[rank+' leads by '+(+u+ +v)+' points','Adding percentages from two different groups does not measure their difference.'],['Every person in both groups met the criterion.','Check whether either percentage reached one hundred.']],report,amount),
 row('exam','exam-tip','Limit the claim',['You have a measured difference. Now ask what the researchers actually did to produce those groups.',experiment?'Assigned conditions':'Preexisting groups'],[limit,'A limit on interpretation']),
 fr(method+' '+results+' Explain the comparison and one limit on the conclusion.',[left+'   '+u+'%     /     '+right+'   '+v+'%',measure,'Describe the difference and a study limitation.'],['Reports the correct direction and size. '+results,'Identifies a justified limitation such as the following. '+limit],report,'Evidence and scope'),
 row('recap','recap','Explain it to a friend',['Starting with the observation, can you explain why '+term+' fits this particular example?',term],[why,'Observation → explanation'],['The data question adds one more layer. '+limit,'Respect the study design'])
 ]};
}
module.exports={build};
if(require.main===module){const d=path.join(__dirname,'ap-psychology');fs.mkdirSync(d,{recursive:true});all.forEach((e,i)=>fs.writeFileSync(path.join(d,e.slug+'.cjs'),"module.exports=require('../psy-lessons.cjs').build("+i+");\n"))}
