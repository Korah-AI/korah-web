const {B,G,R,Y,P,I,M,seq,p,oval,o,dots,t,ar,at,panel:f,story:s,cell,nucleus,leaf,membrane,channel,mito,dna}=require('./pen.cjs');
const X=(x,y,c=B)=>[p(`M${x-15} ${y-38} Q${x} ${y} ${x+15} ${y+38} M${x+15} ${y-38} Q${x} ${y} ${x-15} ${y+38}`,c,null,9),o(x,y,5,5,I,'honey')];
const pair=[X(106,110),X(174,110,R)];
const flower=(x,y,c,k=1)=>at([p('M0 0 Q10 44 0 95',G,null,5),leaf(3,79,.4),seq(6,i=>o(24*Math.cos(i*1.047),24*Math.sin(i*1.047),17,17,c,c===R?'coral':c===P?'blush':c===M?'paper':c)),o(0,0,14,14,Y,'honey')],x,y,k);
const square=(l,r)=>[p('M77 41 L240 41 L240 203 L77 203Z M158 41 L158 203 M77 122 L240 122',B),seq(2,i=>[t(116+82*i,4,i?r:l),t(47,66+82*i,i?r:l)]),seq(4,i=>t(117+82*(i%2),65+82*Math.floor(i/2),[l+l,l+r,l+r,r+r][i],i===3?G:P,26))];
const plant=k=>[p('M139 160 L139 22',G,null,5),leaf(140,109,k),at(leaf(0,0),138,137,-k,k),leaf(139,54,.5),p('M74 156 L206 156 L188 211 L92 211Z',R,'blush'),p('M65 148 L215 148 L215 166 L65 166Z',R,'coral')];
const rail=(y,c=B)=>p(`M20 ${y} L260 ${y}`,c,null,5);
const strand=(seqText,y=100,c=B)=>[rail(y+35,c),[...seqText].map((a,i)=>t(34+i*26.5,y,a,a==='U'?R:c,22))];
const rna=strand('AUGGCUUAA',89,G);
const fork=[p('M14 82 L110 82 L247 14 M14 138 L110 138 L247 206',B,null,5),seq(5,i=>p(`M${22+i*18} 86 L${22+i*18} 134`,Y)),o(111,110,20,20,P)];
const gene=[rail(125),p('M30 98 L83 98 L83 147 L30 147Z',Y,Y),p('M86 98 L125 98 L125 147 L86 147Z',R,R),p('M130 98 L253 98 L253 147 L130 147Z',G,G)];
const rep=[p('M69 66 Q105 28 141 66 L120 111 L90 111Z',P,P)];
const neuron=[p('M49 105 Q132 89 194 111 L259 56 M194 111 L267 114 M194 111 L255 177 M47 102 L13 39 M33 75 L7 80 M48 102 L91 31 M68 69 L59 28 M49 102 L17 183 M36 139 L67 181',B,null,5),o(51,104,26,26,B),nucleus(51,104,16),seq(3,i=>o(98+i*36,99+i*3,14,8,Y,'honey'))];
const gel=(bands)=>[p('M40 10 L240 10 L240 210 L40 210Z',B,B),seq(3,i=>p(`M${61+i*60} 30 L${99+i*60} 30`,I,null,10)),bands.map((lane,i)=>lane.map(y=>p(`M${62+i*60} ${y} L${98+i*60} ${y}`,P,null,6)))];
const edit=(a,b,title,speech)=>f(title,speech,strand(a,42),strand(b,137,R),ar(140,86,140,130));
module.exports={
'5.1':s([cell(),pair],
 f('Homologs pair','These two chromosomes carry the same genes. Each has already been copied into two sisters.',cell(),pair,ar(88,38,119,58),ar(192,38,161,58)),
 f('Meiosis one','Follow the colors. Each cell gets just one homolog, still made of two sisters.',cell(68,110,61),cell(212,110,61),X(68,110),X(212,110,R)),
 f('Meiosis two','Now separate the sisters. In this one-pair model, each product has a single chromosome.',seq(4,i=>at([cell(0,0,46),p('M0 -24 L0 24',i%2?R:B,null,9)],77+i%2*126,58+104*Math.floor(i/2))))),
'5.2':s([pair,p('M91 148 L100 126 M189 148 L180 126',G,null,10)],
 f('Nonsister strands','Find the two inner chromatids. One belongs to each homolog, so these are nonsisters.',pair,ar(105,20,123,60),ar(175,20,157,60)),
 f('Exchange','Follow the crossing strands. Corresponding segments are exchanged between these two chromatids.',p('M67 28 L67 193 M105 28 L105 74 Q105 110 175 131 L175 193',B,null,9),p('M213 28 L213 193 M175 28 L175 74 Q175 110 105 131 L105 193',R,null,9),p(oval(140,103,45,32),G)),
 f('Recombinants','The two mixed-color chromatids carry new combinations. The outside two retain the original combinations.',seq(4,i=>p(`M${65+50*i} 25 L${65+50*i} 195`,i<2?B:R,null,10)),p('M115 130 L115 195',R,null,10),p('M165 130 L165 195',B,null,10))),
'5.3':s([flower(75,73,'teal'),flower(205,73,M)],
 f('Two parents','Each purple parent carries one recessive allele. Watch where that lower-case letter goes.',flower(65,64,'teal'),flower(215,64,'teal'),t(65,174,'Pp'),t(215,174,'Pp')),
 f('Four outcomes','Combine the letter above each column with the one beside its row. Two cells are heterozygous.',square('P','p')),
 f('Three to one','Only the fourth outcome has two recessive copies. That explains the white flower.',seq(4,i=>flower(38+i*68,95,i===3?M:'teal',.72)))),
'5.4':s([flower(53,75,R,.8),flower(140,75,P,.8),flower(227,75,M,.8)],
 f('Incomplete dominance','Red and white parental lines give an intermediate pink phenotype. Both alleles are still present.',flower(48,54,R,.67),flower(232,54,M,.67),ar(78,76,109,126),ar(202,76,171,126),flower(140,143,P,.72)),
 f('Alleles separate','Cross the pink heterozygotes. Count one red genotype, two pink and one white.',square('R','W')),
 f('Codominance','Compare that with a red blood cell displaying both round and triangular antigen markers on its surface.',o(140,110,90,62,R,'blush'),o(140,110,52,28,R),seq(10,i=>{const a=i*.628;return at(i%2?p('M-9 9 L0 -9 L9 9Z',G,G):o(0,0,8,8,B),140+91*Math.cos(a),110+64*Math.sin(a))}))),
'5.5':s(plant(1.3),
 f('Cloned cuttings','Start with genetically identical cuttings. That keeps inherited differences out of the comparison.',at(plant(.8),0,64,.5),at(plant(.8),140,64,.5),t(140,13,'same genotype')),
 f('Bright treatment','These leaves developed under intense light. Compare the blade area with the next plant.',plant(.68),seq(3,i=>ar(12+29*i,6,36+29*i,62))),
 f('Shade treatment','Here the broader blades intercept more light. Keep water, soil and plant age matched.',plant(1.48),p('M5 -14 L275 -14 M5 -4 L275 -4',M,null,5))),
'6.1':s(dna(),
 f('One nucleotide','Trace the phosphate circle to a pentose sugar, then to the attached rectangular nitrogenous base.',o(41,105,28,28,Y,'honey'),p('M70 105 L96 105 M164 105 L191 105',I),p('M92 91 L130 61 L169 91 L154 143 L106 143Z',B,B),p('M192 80 L262 80 L262 130 L192 130Z',G,G)),
 f('Paired strands','Each adenine faces thymine. Each guanine faces cytosine. Follow the two arrows in opposite directions.',strand('ATGCCGTAA',49),strand('TACGGCATT',116,P),ar(20,29,259,29),ar(260,180,20,180)),
 f('RNA folds','A single strand can fold into a hairpin. Complementary positions pair along this stem.',p('M45 193 L102 193 L102 87 C22 -6 258 -6 178 87 L178 193 L235 193',G,null,6),seq(5,i=>p(`M105 ${94+20*i} L175 ${94+20*i}`,i%2?P:Y)))),
'6.2':s(fork,
 f('Open the fork','The purple helicase separates the two parental strands. Each blue strand becomes a template.',fork,ar(140,110,47,110)),
 f('Build new strands','The green copy grows continuously toward the fork. On the lower template, separate fragments grow away.',fork,p('M258 28 L137 89 M137 131 L167 146 M181 153 L211 168 M225 175 L258 192',G,null,6),ar(222,62,159,94),ar(160,115,226,148)),
 f('Seal the nicks','Ligase joins adjacent fragments. Each finished double strand contains one old blue strand and one new green strand.',rail(40),rail(74,G),rail(147,G),rail(181),seq(11,i=>p(`M${30+i*22} 43 L${30+i*22} 71 M${30+i*22} 150 L${30+i*22} 178`,Y)))),
'6.4':s([o(142,52,86,31,P),o(141,155,81,21,P),rna],
 f('Start codon','Find AUG at the left. Once the ribosome starts here, read three letters at a time.',rna,p('M20 139 L20 154 L98 154 L98 139',P),ar(55,20,55,79)),
 f('Matching anticodon','The transfer RNA above GCU brings alanine. Its anticodon pairs with that middle triplet.',rna,p('M124 46 L124 35 L156 35 L156 46',P),t(140,49,'C G A',P),o(140,20,13,13,Y,'honey')),
 f('Stop and release','UAA occupies the last position in this short example. A release factor frees the two-amino-acid chain.',rna,ar(217,185,217,132),dots([[104,35],[132,35]],14,Y,'honey'),ar(160,79,157,23))),
'6.5':s([gene,rep],
 f('Operator occupied','The purple repressor sits on the red operator. Polymerase cannot move through the gene.',gene,rep,ar(21,58,68,78)),
 f('Inducer binds','A sugar derivative changes the repressor shape. Watch the operator become accessible.',gene,at(rep,40,-35),o(146,39,12,12,Y,'honey'),ar(98,80,125,44)),
 f('Transcription','With repression lifted and an activator bound, polymerase can produce a new RNA strand.',gene,o(37,86,19,19,B),o(173,109,37,37,P),ar(160,42,247,42),p('M163 142 Q142 184 115 164 Q81 150 42 192',G,null,5))),
'6.6':s(neuron,
 f('Same genome','Start with a precursor cell. Its nucleus holds instructions for many different cell functions.',cell(),nucleus(140,110,60),at(dna(),92,71,.35)),
 f('Neuron','Notice the branching dendrites and long axon. Proteins expressed here support communication over distance.',neuron),
 f('Beta cell','This pancreatic cell expresses insulin. Small secretory vesicles store the hormone near the membrane.',cell(),nucleus(104,108,37),seq(6,i=>o(170+28*Math.cos(i*1.047),109+50*Math.sin(i*1.047),10,10,Y,'honey')),ar(208,110,276,110))),

'6.7':s([dna(),p(oval(104,109,25,72),R)],
 edit('AUGGCUUAA','AUGGCCUAA','Silent change','Compare the third base of the middle codon. Both GCU and GCC specify alanine.'),
 edit('AUGGCUUAA','AUGGUUUAA','Missense change','Now the middle codon becomes GUU. Valine replaces alanine in the protein.'),
 edit('AUGGCUUAA','AUGAGCUUA','Frameshift','Insert an A after AUG. Read the next two triplets again. The stop has shifted out of frame.')),
'6.8':s(gel([[50,77,103,150,182],[77,150],[50,103]]),
 f('Load samples','The dark slots are wells. Load a size ladder on the left and two samples beside it.',gel([[],[],[]]),dots([[80,30],[140,30],[200,30]],5,R)),
 f('Separate by size','DNA migrates toward the positive end below. Smaller fragments move farther through the gel.',gel([[48,78,116,153,189],[78,153],[48,116]]),ar(261,36,261,171),t(261,182,'+')),
 f('Compare positions','Follow the horizontal guide. The middle sample has a fragment matching this ladder band in length.',gel([[48,78,116,153,189],[78,153],[48,116]]),p('M53 143 L166 143 L166 164 L53 164Z',R)))
};

