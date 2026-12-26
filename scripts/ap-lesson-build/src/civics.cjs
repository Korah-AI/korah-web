const {scene}=require('./civic-ink.cjs');
const {row,mc,fr}=require('./physics-one.cjs');
const fs=require('fs'),path=require('path');
const lines=fs.readFileSync(path.join(__dirname,'civics.txt'),'utf8').trim().split(/\r?\n/).filter(Boolean);
const entries=lines.map(line=>{
 const [topic,title,source,one,s1,w1,two,s2,w2,trap]=line.split('|');
 if(!trap)throw Error('Incomplete '+topic);
 const slug=topic.replace('.','-')+'-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
 return {topic,title,source,slug,one,s1,w1,two,s2,w2,trap};
});
const label=(code,k=2)=>code.split(' ')[k].split(':')[1].replaceAll('_',' ');
const clauses=s=>s.split('. ').map((x,i,a)=>x+(i===a.length-1?'':'.'));
const make=index=>{
 const {topic,title,slug,source,one,s1,w1,two,s2,w2,trap}=entries[index],unit=+topic[0];
 const a=label(one),b=label(two),link=entries[index-1];
 const start=link?'Remember how we used '+label(link.two)+' in the last case? Let’s keep that example nearby while we change the facts.':'Imagine you have a say in a decision that affects your whole town. What gives anyone the authority to make it stick?';
 const stories=(code,s,w)=>[s,'Watch what changes when we focus on '+label(code,1)+'. Which detail will carry the most weight?',w];
 const pick=(id,s,w,key,which)=>{
  const opts=[[key]],alternatives=which?[a]:[];
  for(let j=1;j<entries.length&&opts.length<4;j++){
    const other=entries[(index+j)%entries.length], option=which?label(other.two):label(other.one);
    if(option===a||option===b||opts.some(o=>o[0]===option))continue;
    opts.push([option,'That answer would fit a different situation. '+(which?other.s2:other.s1)+' Here, focus on '+label(which?two:one,1)+'.']);
  }
  if(which)opts[1]=[a,'That explained our first case. Compare what happened there with the new evidence about '+label(two,1)+'.'];
  return mc(id,'Which interpretation fits?',s+' Which option best explains what happened?',[label(which?two:one,0)+'   →   '+label(which?two:one,1),'Which interpretation fits the facts?'],opts,'If you picked '+key+', you found the important distinction. '+w,key);
 };
 const prompts=['What would you put in a one sentence explanation?','How would you persuade a classmate who disagrees?','Which detail would you underline in an exam prompt?','What would you need to show a skeptical reader?'];
 const hook=prompts[index%4];
 const min=(s)=>s.split(' ').length<7?'Here is the key to this case. '+s:s;
 return {topic,title,unit,slug,objectives:[{code:topic,statement:'Apply '+title+' to distinguish '+a+' from '+b+'.'}],beats:[
 row('opening','hook','Who gets to decide?',[start,title],[s1+' What do you predict?','First case   •   '+label(one,0)]),
 row('lens','idea','What to look for',['Take a moment to identify the actor and the decision. In our example the starting point is '+label(one,0)+'.',label(one,0)],['Keep this reference in view as we test the explanation. '+source+'.','Reference   •   '+source]),
 scene('case','Trace the first case',one,stories(one,s1,w1)),
 row('reason','idea','Make the connection',[min(w1),a],['Try explaining the connection in your own words. What role does '+label(one,1)+' play in your argument?',label(one,1)+'   →   '+a]),
 pick('identify',s1,w1,a,false),
 row('trap','mistake','Test the shortcut',['It is easy to slide from a supported conclusion to a much broader one. Here is the limit.','Check the scope'],[min(trap),a+'   •   limits']),
 scene('compare','Change the facts',two,stories(two,s2,w2)),
 row('contrast','idea','Two different claims',['Pause here. In the first example, '+label(one,1)+' pointed us toward '+a+'.',a],['In the new situation, the crucial detail is '+label(two,1)+'. '+w2,b]),
 pick('apply',s2,w2,b,true),
 row('tip','exam-tip','Build a defensible answer',[hook+' Start by naming a specific action from each case.',label(one,0)+'   /   '+label(two,0)],['Connect the evidence to your claim with the word because. An example alone leaves the reasoning for your reader to guess.','Action → mechanism → consequence']),
 fr('Explain the difference between these cases. '+s1+' '+s2,[label(one,0)+'   /   '+label(two,0),'Explain each outcome using specific evidence.'],['Connects the first observation to '+a+'. '+w1,'Explains how the second case differs. '+w2],w1+' '+w2,a+'   /   '+b),
 row('recap','recap','Keep the distinction',['If you can separate '+a+' from '+b+', you have taken the most important step.',a+'   /   '+b],['Let’s keep one detail for the next comparison. '+trap,label(two,1)])
 ]};
};
module.exports={make};
if(require.main===module){
 const dir=path.join(__dirname,'ap-us-government');fs.mkdirSync(dir,{recursive:true});
 entries.forEach(({slug},i)=>fs.writeFileSync(path.join(dir,slug+'.cjs'),"module.exports=require('../civics.cjs').make("+i+");\n"));
}
