const {mito,chloroplast}=require('./organelles.cjs');
const {at,t,p,I,G,B,P,R}=require('./pen.cjs');
const key=(x,y,s,d,c)=>[p(d,c,null,2),t(x,y,s,c,23)];
module.exports={
 mo:at(mito.slice(0,2),44,100,1.8),
 mc:[t(300,12,'Mitochondrion',R,32),key(147,84,'outer membrane','M147 119 L147 147 L165 166',I),
 key(403,84,'cristae','M403 119 L403 141 L319 305',R)],
 ml:[t(300,466,'ATP synthase on the inner membrane',R,23),
 key(166,398,'matrix','M166 391 L166 359 L140 310',B)],
 mcl:[at(mito.slice(-3),44,100,1.8),key(418,398,'ATP synthase','M418 391 L418 345 L350 233',P)],
 co:at(chloroplast.slice(0,3),648,100,1.8),
 cg:[at(chloroplast.slice(3,-10),648,100,1.8),t(900,12,'Chloroplast',G,32),
 key(774,84,'granum (stack)','M774 119 L774 144 L760 237',G),
 key(1030,84,'thylakoid','M1030 119 L1030 234',I)],
 cl:[t(900,466,'Light reactions on thylakoid membranes',G,23),key(790,398,'stroma','M790 391 L790 368',B)],
 cgl:[key(1020,398,'lamella','M1020 391 L1020 360 L967 327',G),t(900,509,'Carbon fixation in the stroma',B,22)],
 both:[at(mito.slice(2,-3),44,100,1.8),at(chloroplast.slice(-10),648,100,1.8),
 t(300,509,'Respiration releases energy from fuel',B,22),
 t(600,576,'Both have a double envelope, DNA loops and ribosomes (dark dots).',P,25)]
};
