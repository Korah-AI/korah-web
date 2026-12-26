const {make,ground,ball,coil,rover,vec,txt,note,arc,eq,p,o,seq,I,M,B,P,V,G,Y}=require('../phys-lab.cjs');
module.exports=make(
"2-9-circular-motion",
"Circular Motion",
"A stretched spring pulled our case inward. Could an inward force keep an object moving at constant speed?",
"Imagine swinging a puck around a fixed pin on a frictionless table.",
["View the table from above. The string keeps the puck at a fixed radius from its center.",o(565,231,160,160,M),o(565,231,10,10,I,'teal'),p('M565 231 H725',I),ball(725,231,22),txt(493,212,'Pin'),p('M211 64 V406 H1007 V64 H211 Z',M,null,1),txt(296,211,'Top view')],
["At the rightmost point the puck moves straight upward on the page. Its velocity is tangent to the circle.",p('M725 204 V65 L713 81 M725 65 L737 81',B,null,5),txt(840,102,'Velocity')],
["The tension points left toward the pin. A perpendicular net force turns velocity without changing its magnitude.",vec(725,581,231,P),arc(929,307,679,242),txt(954,329,'Tension')],
"Inward net force turns velocity",
"Sum the radial components of real forces. Their inward total supplies the required centripetal force.|Speed equals circumference divided by period. A larger speed at fixed radius requires more inward acceleration.",
"F_{\\rm in}=mv^2/r,\\qquad v=2\\pi r/T",
"Should we draw a separate centripetal force alongside tension?|Centripetal describes the role played by the inward net force. Counting it twice doubles the prediction.",
"What direction does the puck initially travel if the string breaks?",
"The puck keeps its instantaneous velocity along the tangent because the inward interaction is gone.|Follow the tangent",
[["Tangent"],["Radially outward","No outward push occurs."],["Toward center","Tension disappears."],["Around the circle","Turning requires a force."]],
"Speed (m/s)|Tension (N)|m/s|N",
[2,2,8,18],
"Use a one kilogram puck and a two meter radius. Begin at two meters per second.|F=1(2)^2/2=2\\,\\mathrm N|Two newtons of inward tension keeps the puck moving in its circle.",
"Double speed to four meters per second while keeping mass and radius unchanged.|F=1(4)^2/2=8\\,\\mathrm N|Tension reaches eight newtons. The speed factor is squared, so the force quadruples.",
"A 1 kg puck moves at 6 m/s on a 2 m radius. Find net force.|18 N inward|Square six and divide by two. Eighteen newtons points inward even though velocity is tangent.");


