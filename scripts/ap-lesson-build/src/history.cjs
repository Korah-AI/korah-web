// AP United States History. Storyboards are original interpretive sketches.
const {teach,mc,fr,txt,note,arc,p,I,M,B,P,V,G}=require('./physics-one.cjs');
const {art}=require('./history-art.cjs');
const lessons={},periods=['','1491–1607','1607–1754','1754–1800','1800–1848','1844–1877','1865–1898','1890–1945','1945–1980','1980–present'];
const slugOf=(id,title)=>id.replace('.','-')+'-'+title.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
function card(id,role,title,...steps){
 return teach(id,role,title,...steps.map(([speech,label],i)=>[speech,note(label,44+i*125,i%2?I:V)]));
}
function scene(id,row,period,ending){
 const [a,x,s,b,y,t,c,z,u]=row;
 const intro=id==='context', atop=intro?165:210, btop=intro?165:150, ctop=atop;
 const first=art(a,219,atop,.96), middle=art(b,600,btop,1.01), last=art(c,981,ctop,.96);
 const pointer=(x,y,w)=>arc(x,y,w,y-7);
 const mark=p('M834 '+(ctop+168)+'q141 -7 290 0',V,null,3);
 return teach(id,'idea',intro?'Trace the evidence':'A second perspective',
 [s,txt(600,12,period,M,22),first,txt(219,atop+119,x,B,23)],
 [t,pointer(358,atop,450),middle,txt(600,btop+119,y,V,23)],
 [u,pointer(750,ctop,843),last,txt(981,ctop+119,z,P,23)],
 [ending,mark]);
}
function add(id,title,raw){
 const unit=+id.split('.')[0],period=periods[unit];
 const rows=raw.trim().split(/\r?\n/).map(s=>s.split('|').map(t=>t.trim()));
 if(rows.map(r=>r.length).join()!=='3,9,4,9,4,8,3')throw Error(id+' fields '+rows.map(r=>r.length));
 const [[link,question,focus],a,[event,interpret,evidence,lesson],b,[contrast,reading,example,insight],[q,key,wrong,fix,bad,hint,other,reason],[ask,claim,why]]=rows;
 const idx=unit*3+(+id.split('.')[1]), choose=arr=>arr[idx%arr.length];
 const position=idx%3;
 const evidenceOptions=[ [example], [evidence,'That was the first worked case. Which detail belongs to the second?'],[choose(['An assumption about every community','A claim about everyone in the period','A prediction without historical support']),'Look for a specific historical observation you can verify.'], [choose(['The period dates alone','A modern opinion about the outcome','The title of the course unit']),'Use evidence that directly connects the event to the interpretation.']];
 const header=title.length>56?'Period '+unit+'   •   '+period:title;
 const slug=slugOf(id,title);
 lessons[id]={slug,title,unit,topic:id,objectives:[{code:id,statement:question+' '+focus}],beats:[
 card('hook','hook',header,[link,'Period '+unit+'   •   '+period],[question,focus]),
 scene('context',a,period,choose(['Which detail helps explain that result?','What changed between the first and last images?','Keep the last piece of evidence in mind.','Try connecting these three details in your own words.'])),
 card('first','example','Read a specific case',[event,evidence],[interpret,lesson]),
 mc('identify','Check the explanation',q,[q],[[key],[wrong,fix],[bad,hint],[other,reason]],'Here’s the connection. '+interpret+' '+a[8],key),
 card('error','mistake','Test the tempting claim',[choose(['If you were considering this option, let’s test it against the evidence.','One explanation may sound convincing until we ask what it leaves out.','Let’s give this alternative a fair test. Which detail would weaken it?']),wrong],[fix,evidence],[a[5],lesson]),
 scene('comparison',b,period,choose(['Notice what this case adds to our earlier explanation.','Would the same interpretation work here?','Try to name one difference before moving on.','What does the new evidence let us say?'])),
 card('second','example','Work through another case',[contrast,example],[reading,insight]),
 mc('source','Match evidence to a case',choose(['Think back to the second worked example. Which specific evidence did we use?','Which piece of evidence anchored the second case we just worked through?','If you were rebuilding the second example from your notes, which detail would you select?']),['Evidence from the second worked case'],evidenceOptions,'That’s the detail to use. '+reading,example),
 card('compare','idea','Weigh the two cases',[choose(['If these events still run together, here’s one way to separate them. Start with the earlier case we discussed.','A useful comparison begins with the evidence for each case. Think back to our first example.','Try a two column comparison in your notes. Name the evidence before interpreting it.']),evidence],[interpret,lesson],[reading,insight]),
 card('tip','exam-tip','Defend a historical claim',[choose(['In an argument, make a specific claim. Then explain how a particular observation makes it more convincing.','Try covering the labels. Can you identify who acted, what happened and how the evidence supports an explanation?','When you write this up, move from the event to the reasoning. A name on its own leaves the connection unstated.','As you weigh this evidence, ask whose perspective is visible and what another account might add.']),focus],[contrast,example],[reading,insight]),
 fr(ask+' Support your answer with evidence.',[ask,'Use one historical detail.'],['Explains this idea or a defensible alternative. '+claim,'Supports it with accurate evidence and reasoning, for example, '+why],claim+' '+why,focus),
 card('recap','recap','Keep the connection',[claim,focus],[why,insight],[choose(['If you can explain the link in your own words, you’re ready to carry it forward.','You’ve worked from a specific observation to a claim. See if you can reconstruct the argument without looking.','Before moving on, try saying which detail made the largest difference to your explanation.']),evidence+'   •   '+example])
 ]};
}
function emit(file){for(const [k,l] of Object.entries(lessons)){require('fs').writeFileSync(__dirname+'/ap-us-history/'+l.slug+'.cjs',"module.exports=require('../"+file+".cjs')['"+k+"'];\n")}}
module.exports={add,emit,lessons};
