const {make,ground,ball,coil,rover,vec,txt,note,arc,eq,p,o,seq,I,M,B,P,V,G,Y}=require('../phys-lab.cjs');
module.exports=make(
"3-3-potential-energy",
"Potential Energy",
"A rope transferred twelve joules to our sled. What if that rope raises a load slowly instead?",
"Even at the same final speed, that energy can stay in the Earth and load system.",
["Hoist a ball from the reference level to a shelf. Mark the vertical separation, ignoring the route taken.",ground,ball(258,308),p('M631 146 H964 M659 146 L753 239 V146 M921 146 V339',I),ball(789,115),p('M492 115 V308 M478 115 H506 M478 308 H506',B)],
["Draw two possible routes to the shelf. The starting and ending heights agree for both.",p('M258 276 V115 H738 M301 308 Q413 24 737 101',V),txt(497,387,'Reference height')],
["Gravity does negative work during the lift. The system gains exactly that much gravitational potential energy.",arc(608,237,499,209),txt(721,266,'Height change',P)],
"Choose a reference height",
"Near Earth the change in gravitational potential energy depends on vertical displacement.|A spring stores energy differently. Its force grows with deformation, giving a triangular area under the stretching force graph.",
"\\Delta U_g=mg\\Delta y,\\qquad U_s=\\tfrac12 kx^2",
"Must a higher reference level change the energy transferred during the lift?|A new zero shifts both gravitational energy readings equally. Their difference stays the same.",
"What happens to spring energy when extension doubles?",
"The ideal spring stores energy proportional to extension squared. Two squared gives four.|Elastic energy grows quadratically",
[["Quadruples"],["Doubles","Force doubles. Energy includes displacement too."],["Halves","A larger stretch stores more."],["Unchanged","The deformation changed."]],
"Rise (m)|Energy gain (J)|m|J",
[1,20,40,60],
"Raise two kilograms one meter. Use a gravitational field of ten newtons per kilogram.| \\Delta U_g=2(10)(1)=20\\,\\mathrm J|The twenty newton weight moves through a one meter rise, storing twenty joules.",
"Lift the same mass two meters above the original level along a winding ramp.| \\Delta U_g=2(10)(2)=40\\,\\mathrm J|The energy gain is forty joules because the vertical change doubled. The ramp length never entered.",
"Raise 2 kg by 3 m with gravity 10 N/kg. Find the energy gain.|20 N times 3 m gives 60 J.|The system gains sixty joules. Multiply two kilograms by ten newtons per kilogram by the three meter rise.");

