// Spoken walkthroughs of the drawings. Calculations get a separate pass in worked().
const guided={
 '2.7':[
  ['Start in the middle. Both oxygen atoms are the same distance from carbon.',
   'Each double bond counts as one direction of electron density. Watch the two arrows point outward.',
   'Try pulling equally on opposite ends of a rope. The bonds are polar, but those pulls cancel.'],
  ['Find the two pairs of dots on oxygen. They take up space even though they are not atoms.',
   'The two hydrogens sit below oxygen. Both bond dipoles point back toward it.',
   'The sideways pulls cancel. The upward parts add, so this time we get a polar molecule.']],
 '3.8':[
  ['Find the sodium ion and the chloride ion. These are separate particles in solution.',
   'Look at the red oxygen ends of the nearby water molecules. They face the positive sodium ion.',
   'Now look at chloride. The blue hydrogen ends point inward instead. This is a snapshot, so the waters can move.'],
  ['Keep your eye on charge as we swap sodium for magnesium. Which ion now needs a second partner?',
   'The oxygen ends still face the positive ion. Only a few of the neighboring waters are shown.',
   'Follow the two chloride ions. Each has its own neighbors, and the positive hydrogen ends face inward again.']],
 '5.10':[
  ['Read energy up the vertical axis. Reaction progress tells you where we are along the pathway, not how many seconds have passed.',
   'Trace the first climb and drop. The dip between the peaks represents an intermediate.',
   'Put a finger on the start of each climb. The first rise is much larger, even after accounting for the higher valley.'],
  ['We are using the same energy scale. This time the intermediate lies below the reactants.',
   'Pause in that valley. To reach the second peak, you have to climb all the way back out.',
   'Measure both rises from their own starting levels. Which step has the larger barrier now?']],
 '6.2':[
  ['Imagine tracking energy as bonds rearrange. The marks on the left give you a scale in kilojoules per mole.',
   'Trace the curve over the peak. Even though the products finish lower, the reactants first have to get uphill.',
   'The green climb measures the forward barrier. To decide whether heat leaves, compare the two ends instead.'],
  ['The axes have stayed put. Start low on the left and watch where the products end up.',
   'Run your finger down from the peak. We drop some distance, but we never get back to our starting level.',
   'If you picked the height of the peak, that is an easy mix-up. Read the final plateau against the initial one.']],
 '8.5':[
  ['Picture adding base a drop at a time. Read volume along the bottom and pH up the side.',
   'Halfway across to equivalence, we still have plenty of strong acid. The curve is close to the bottom.',
   'Near equal amounts, a tiny addition moves the pH a long way. Find the middle of that steep rise.'],
  ['Keep the acid volume and concentration the same. We are changing only the identity of the acid.',
   'Look at the gentle slope halfway to equivalence. Acid and its conjugate base are present in nearly equal amounts.',
   'The steep rise still comes at the same volume. Its center has moved above neutral because acetate reacts with water.']],
 '9.8':[
  ['Look at the two separate solutions. Zinc is on the left, and copper is on the right.',
   'Trace the wire from zinc to copper. Electrons cross the wire, while ions can move through the salt bridge below it.',
   'A zinc atom leaves its electrode as an ion. Across the bridge, a copper ion gains electrons and joins the metal.'],
  ['Here both electrodes dip into a single melt. There is no water competing for electrons.',
   'See the power supply? It removes electrons at the positive anode and delivers them at the negative cathode.',
   'Find the gas bubbles on the left. Chloride gives up electrons there. On the right, sodium ions gain electrons.']]
};
module.exports=guided;
Object.assign(guided,require('./tour-1.cjs'));
Object.assign(guided,require('./tour-2.cjs'));
Object.assign(guided,require('./tour-3.cjs'));
Object.assign(guided,require('./tour-4.cjs'));
Object.assign(guided,require('./tour-5.cjs'));
Object.assign(guided,require('./tour-6.cjs'));
Object.assign(guided,require('./tour-7.cjs'));
Object.assign(guided,require('./tour-8.cjs'));
Object.assign(guided,require('./tour-9.cjs'));
