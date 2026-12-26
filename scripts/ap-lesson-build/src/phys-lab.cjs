const H=require('./physics-one.cjs');
const {teach,row,mc,fr,rover,vec,under,txt,note,arc,eq,p,o,seq,I,M,B,P,V,G,Y}=H;
const ground=p('M124 339 H1076 M124 351 H1076 '+seq(38,i=>'M'+(130+25*i)+' 351 l-10 12').join(' '),I,null,2);
const ball=(x,y,r=30,c=P)=>[o(x,y,r,r,I,c===P?'pink':'teal'),o(x-r*.3,y-r*.3,r*.2,r*.2,c,'paper'),p('M'+(x-r*.7)+' '+y+' Q'+x+' '+(y+r)+' '+(x+r*.7)+' '+y,c)];
const coil=(a,b,y)=>p('M'+a+' '+y+seq(16,i=>' L'+(a+(b-a)*(i+1)/17)+' '+(y+(i%2?18:-18))).join('')+' L'+b+' '+y,V,null,4);
function make(id,title,link,hook,setup,action,meaning,summary,law,formula,trap,task,why,choices,cols,data,work,more,close){
 const topic=id.slice(0,3).replace('-','.'),unit=+id[0];
 const [xname,yname,xunit,yunit]=cols.split('|'),[a,b,c,d]=data;
 const fmt=n=>+n.toFixed(3);
 const X=i=>283+207*i,Y1=n=>392-270*n/Math.max(b,c,d);
 const grid=[p(seq(4,i=>'M'+X(i)+' 100 V392').join(' ')+seq(6,i=>'M283 '+(392-i*54)+' H904').join(' '),M,null,.65),p('M283 85 V392 H925 M275 96 L283 85 L291 96 M914 384 L925 392 L914 400',I),txt(281,31,yname,V),txt(1020,440,xname,V,19),seq(4,i=>txt(X(i),408,fmt(i*a),M,20)),txt(260,397,0,M,18)];
 function point(i,n,color){
 let x=X(i),y=Y1(n);
 const f=z=>id.startsWith("2-6")?b/(z*z):(c===4*b?b*z*z:b+(z-1)*(c-b)); const segment=i===2?[p(seq(33,j=>(j?"L":"M")+X(1+j/32)+" "+Y1(f(1+j/32))).join(" "),V,null,4)]:[]; return [segment,p('M283 '+y+' H'+x+' V392',color,null,2),o(x,y,7,7,color,'teal'),txt(220,y-13,n,color),i===2?arc(x+93,y-55,x+9,y-5):[]]}
 const result=n=>n+' '+yunit;
 const step=i=>fmt(a*i)+' '+xunit;
 const [bad,fix]=trap.split('|');
 const [first,calc,answer]=work.split('|'),[second,calc2,answer2]=more.split('|');
 const [third,calc3,answer3]=close.split('|');
 const [q,reason]=why.split('|');
 const [basis,predict]=law.split('|');
 const vals=[b,c,d,0];
 if(new Set(vals).size<4)throw Error('distinct');
 return {slug:id,topic,unit,title,objectives:[{code:topic,statement:summary+'. '+basis}],beats:[
 row('start','hook','One change to watch',[link,title],[hook,summary]),
 teach('model','idea',summary,setup,action,meaning,[basis,note(summary,452)],['Keep that relationship in mind.',under(507)]),
 row('law','idea','Choose the model',[basis,summary],[predict,'$'+formula]),
 row('first','example',xname+' = '+step(1),[first,step(1)],[answer,'$'+calc],['Keep that first result handy for the next trial.',result(b)]),
 mc('identify','Check your model',task,[task],choices,q,reason),
 row('trap','mistake','A tempting shortcut',[bad,'Where can the shortcut fail?'],[fix,reason]),
 teach('trials','idea','Compare two trials',
 ['Let’s organize those measurements. Read the horizontal scale first, and check what we are measuring vertically.',grid],
 ['Place the first result directly above its input. Follow the horizontal guide back to read the output.',point(1,b,B)],
 ['Now look at the next setting. Follow the guides from the marked point. Which variable changed?',point(2,c,P)],
 ['Try reconstructing the calculation before I show you the steps.',eq(calc2,490)],['Now compare those two readings.',under(565)]),
 row('second','example','Verify the prediction',[second,step(2)],[answer2,'$'+calc2],[fix,result(c)]),
 mc('read','Read the second trial','Which output belongs to the second setting?',['Second setting   •   '+step(2),yname],[[result(c)],[result(b),'That matches our first trial. Follow the second vertical guide.'],[result(d),'That belongs to a different setting. Compare your input with the horizontal axis.'],[result(0),'The second point sits above zero. Read across to the left.']],answer2+' You matched the calculation to the point.',step(2)+'   →   '+result(c)),
 row('exam','exam-tip','Justify the change',['When you write your explanation, start by naming the condition that makes this model appropriate.',summary],[predict,'$'+formula],['Then compare the two results with units. That gives your reader a way to check your reasoning.',result(b)+'   →   '+result(c)]),
 fr(third+' Explain your calculation using the same model.',[third,'Show your reasoning and units.'],['Shows the reasoning in words or equations used to reach the model answer.','Obtains '+result(d)+' or an equivalent value with units.'],answer3,calc3),
 row('recap','recap','Connect the evidence',[q,reason],[answer3,result(d)],[meaning[0],summary])
 ]}}
module.exports={...H,make,ground,ball,coil};




