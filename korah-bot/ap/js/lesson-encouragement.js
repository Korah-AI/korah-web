// Acknowledgements only play on a correct selection. The same explanation
// also plays after "Show answer", where a congratulation would be misleading.
const reasons = {
  'check-hbond': "Yes, you spotted the connection between two different molecules.",
  'check-heat': "Right, you connected the small temperature change to hydrogen bonding.",
  'check-carbon': "Exactly. You traced the carbon back to its source.",
  'check-tracer': "Yes, you followed the sulfur into an amino acid.",
  'check-bloom': "Right. You figured out what was limiting growth in the pond.",
  'check-predict': "You got it. You accounted for all three atoms.",
  'check-count': "Yes, you counted the connections between the pieces.",
  'check-diagram': "That's it. Following the water tells you which reaction you have.",
  'check-ends': "Right. You found where the enzymes can get to work.",
  'check-runner': "Yes, you connected the branching pattern to a runner's need for fuel.",
  'check-change': "Exactly. You worked out what losing branches would change.",
  'check-waters': "You got it. You matched each new bond to a water molecule.",
  'check-liquid': "Right. You used the shape of the tails to predict how they pack.",
  'check-cold': "Yes. You figured out how the membrane can stay flexible in the cold.",
  'check-add': "That's right. You found the growing end of the strand.",
  'check-complement': "You got both parts, the base pairs and the direction.",
  'check-percent': "Exactly. You used the pairing rule to find the missing percentage.",
  'check-peptide': "Yes. You found the two groups that join the amino acids.",
  'check-levels': "Right. You recognized a local fold in the backbone.",
  'check-sulfur': "That's it. You traced the sulfur to a bond between side chains."
};

export function acknowledgement(course, slug, id, attempts) {
  const specific=course==='ap-biology' && /^1-[1-7]-/.test(slug) && Object.hasOwn(reasons,id);
  const key=attempts>1?'retry':specific?id:'correct';
  const text=key==='retry'?"Yes, you've got it now. That second look paid off.":
    specific?reasons[id]:"Yes, that's right. Let's see why.";
  return {key,text};
}
