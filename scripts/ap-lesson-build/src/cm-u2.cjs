const {add,emit,lessons}=require('./cm-course.cjs');
add('2.1',['L (m)','Center (m)',3,L=>2*L/3,'m','m'],String.raw`
Our last launch landed twenty meters away. Now give that projectile some length.|Which point on a tumbling rod follows the familiar parabola?|Weight each position by mass
Mark the rod from its left end. Its linear density increases in proportion to position.|Imagine slicing the rod into narrow pieces. Darker, larger marks represent more mass per unit length.|The balance point shifts toward the heavier right end. It stays inside the rod.
For a continuous rod, integrate position times density and divide by the total mass.|\lambda=kx,\quad x_{cm}=\frac{\int_0^L kx^2dx}{\int_0^L kx\,dx}=\frac{2L}{3}|Notice that the density constant cancels. Only its pattern along the rod matters here.
For a three meter rod, the numerator contributes nine times k. The mass is four and a half times k.|x_{cm}=9/4.5=2\,\mathrm m|Two meters from the left is beyond the geometric midpoint, just as we expected.
Extend the same density rule to six meters. Integrate over the longer rod.|x_{cm}=72/18=4\,\mathrm m|The center doubles its distance from the left while remaining two thirds of the way along.
Double the density everywhere. Where does the center move?|It stays put|Twice as far|The denominator doubles too.|To the midpoint|The density is still nonuniform.|To the right tip|Some mass still lies to the left.
Why does the center follow a parabola in free flight?|In uniform gravity without drag, only gravity acts externally.|Internal forces cancel in the sum, leaving the center with constant downward acceleration even as the rod rotates.`)
add('2.2',['Pull (N)','a (m/s²)',6,F=>F/3,'N','m/s²'],String.raw`
The rod balanced two thirds of the way along. Replace it with a uniform crate.|How can four features of a drawing hide just three external forces?|Isolate the crate
Mark the crate center on a smooth level floor. Treat the entire crate as one particle.|Earth pulls down and the floor pushes up. Vertical acceleration is zero.|A horizontal rope supplies the only unbalanced force. Velocity would need a separate diagram.
Sum only forces acting on the selected object. Do that separately along each axis.|N-mg=0,\qquad F=m\frac{dv_x}{dt}|A motion arrow represents velocity. Including it in the force sum would mix incompatible units.
Pull a three kilogram crate with six newtons. Divide the horizontal resultant by mass.|a_x=6/3=2\,\mathrm{m/s^2}|Speed increases by two meters per second each second if the crate is moving right.
Now double the horizontal pull. Nothing about the vertical balance has changed.|a_x=12/3=4\,\mathrm{m/s^2}|Four meters per second squared is exactly twice the initial acceleration.
Which arrow belongs on the crate diagram?|Rope on crate|Crate on rope|Check which object receives the force.|Crate on Earth|Earth receives this one.|Crate velocity|Velocity is measured in meters per second.
How does pulling upward at an angle affect the normal force?|The normal force drops as long as floor contact remains.|With zero vertical acceleration the upward rope component and the normal together balance weight.`)
add('2.3',['Force (N)','a (m/s²)',4,F=>F/2,'N','m/s²'],String.raw`
Keep the crate and exchange its rope for a light compressed spring.|If the pushes match, why could the rover accelerate faster?|Look for two recipients
Our rover and cargo rest on a smooth horizontal track. Choose rightward as positive.|A massless spring between them pushes the rover left and the cargo right.|Separate the recipients. The spring transmits equal magnitudes even if the two accelerations differ.
Each contact has its own third law pair. The two end forces on a massless spring must balance.|F_{sR}=-F_{Rs},\quad \lvert a_R\rvert=F/m_R|The spring pushing the rover pairs with the rover pushing the spring. Keep the bodies in that order.
The rover has mass two kilograms. At one instant the spring applies four newtons.|a_R=-4/2=-2\,\mathrm{m/s^2}|The rover acceleration has magnitude two, directed left. The graph will track that magnitude.
Compress farther for an eight newton push. The four kilogram cargo also experiences eight newtons.|a_R=-8/2=-4,\quad a_C=8/4=2\,\mathrm{m/s^2}|Rover acceleration magnitude is four. Cargo acceleration magnitude is only two because its mass is larger.
Which force pairs with spring on cargo?|Cargo on spring|Spring on rover|Both forces originate on the spring.|Gravity on cargo|Gravity has a different source.|Normal on cargo|Both act on the same body.
Why does the combined center remain at rest?|The net external horizontal force on the combined system vanishes.|Include the spring. Internal contact pairs cancel and the system starts with zero total momentum.`)
add('2.4',['Time (s)','x (m)',2,t=>1+3*t,'s','m'],String.raw`
The combined center stayed still. Could we observe that very same center moving?|What changes when an observer glides past at constant velocity?|Zero resultant preserves velocity
Consider a rover coasting with its motor off. Ignore resistance on the horizontal track.|Position sensors see the same rightward velocity at two different times.|The vertical forces balance. No continuing horizontal force is needed for this motion.
In an inertial frame zero resultant means momentum stays constant. For fixed mass that preserves velocity.|\frac{dp}{dt}=0,\quad x(t)=x_0+v_0t|Constant position is just one special case. The initial velocity determines which case applies.
Start at one meter and move at three meters per second. Integrate over two seconds.|x=1+\int_0^2 3\,dt=7\,\mathrm m|The rover travels six meters. Its position is seven because we started one meter from the origin.
Wait until four seconds have elapsed. Keep the same initial position.|x=1+3(4)=13\,\mathrm m|Another two seconds adds the same six meters. The slope stays constant.
Which observation rules out zero net force on this fixed mass?|A changing direction|A large constant speed|A large speed can remain constant.|A negative velocity|A negative sign specifies direction.|A nonzero position|Shifting the origin changes position.
An observer moves right at three meters per second. What does she see?|The rover is at rest relative to her.|Subtract the same constant velocity from the rover velocity. Both frames still measure zero acceleration.`)
add('2.5',['Time (s)','v (m/s)',1,t=>t*t,'s','m/s'],String.raw`
Our rover coasted at three meters per second. This time we start from rest and ramp up a pull.|How does a changing force build velocity?|Accumulate the acceleration
Treat two crates in contact as a single three kilogram load on a frictionless track.|The external pull grows by six newtons each second to the right.|Contact forces redistribute acceleration between the crates. They cancel when we sum over the complete load.
The derivative of momentum equals the net external force. With fixed mass we can integrate acceleration.|F=6t,\quad a=2t,\quad v=\int_0^t 2u\,du=t^2|Initial velocity is zero. Replacing the entire growing force by its final value would overestimate the change.
At one second the acceleration reaches two. Average acceleration over the ramp is one.|v(1)=\int_0^1 2t\,dt=1\,\mathrm{m/s}|One meter per second agrees with the area of the acceleration triangle.
Extend the ramp to two seconds. Both its duration and its final acceleration double.|v(2)=\tfrac12(2)(4)=4\,\mathrm{m/s}|Velocity reaches four meters per second. Doubling both triangle dimensions quadruples the area.
Double the total mass at fixed force history. Final speed?|Halved|Doubled|Mass divides the force.|Unchanged|Momentum change stays fixed but mass changes.|Quartered|Mass appears just once in the denominator.
Why does the velocity graph bend upward?|The slope of velocity increases with time.|Force grows linearly and mass stays constant, so acceleration increases throughout the ramp.`)
add('2.6',['r (R)','g (m/s²)',1,r=>36/(r*r),'R','m/s²'],String.raw`
Doubling mass halved acceleration for the same applied pull. Does doubling a falling mass do that too?|What sets gravitational acceleration outside a spherical planet?|Measure from the center
Draw a planet and a small satellite outside its surface. Keep the planet mass fixed.|Measure center to center. Surface altitude leaves out an entire planetary radius.|Each gravitational force points toward the other mass. Their magnitudes match.
Divide gravitational force by the satellite mass to obtain the local field magnitude.|F=\frac{GMm}{r^2},\quad g=\frac{GM}{r^2}|The satellite mass appears in both force and inertia, so it cancels from acceleration.
Choose a planet with surface field thirty six meters per second squared. Measure radial distance in planetary radii.|r=R,\quad GM/R^2=36\,\mathrm{m/s^2}|At one radius from the center we recover the surface reading.
Move one radius above the surface. This doubles the center distance.|g(2R)=36/2^2=9\,\mathrm{m/s^2}|A quarter of the original field remains. It still points toward the center.
What changes if satellite mass doubles here?|Force doubles|Field doubles|The planet supplies the field.|Acceleration halves|Gravity also grows with satellite mass.|Force stays fixed|Both masses enter the force law.
Explain the sign of the derivative of field magnitude with radius.|The derivative is negative outside the planet.|Differentiation gives negative two times the gravitational parameter over radius cubed. The magnitude falls with radius.`)
add('2.7',['N (N)','Friction (N)',10,x=>.4*x,'N','N'],String.raw`
Gravity gave us a field of nine at twice the radius. Back on a floor, contact changes the story.|Does increasing a pull always increase the friction force?|Check for sliding first
Push a crate across a rough horizontal surface. The crate slides toward the right.|Our applied force points along the motion. The normal support points upward.|Sliding friction opposes relative motion at contact. Its magnitude depends on the normal force.
Static friction adapts up to a limit. In the simple kinetic model sliding friction has a fixed ratio to normal force.|f_s\leq\mu_s N,\qquad f_k=\mu_k N|The static inequality becomes equality only at the threshold of slipping.
Use kinetic coefficient zero point four and normal force ten newtons. The surfaces are already sliding.|f_k=0.4(10)=4\,\mathrm N|Four newtons acts left. Our plot measures the magnitude of that force.
Add cargo until the normal force reaches twenty newtons. Keep the materials unchanged.|f_k=0.4(20)=8\,\mathrm N|Eight newtons is twice the previous magnitude. The ratio stays dimensionless.
At rest, pull with 3 N below a 6 N static limit. Friction magnitude?|3 N|6 N|The limit is a ceiling.|0 N|The pull must be balanced.|9 N|Do not add the limit to the applied force.
Why can a stationary block have nonzero friction?|Static friction can balance an applied tangential force.|When the applied force stays below the threshold, zero acceleration requires an equal opposing force.`)
add('2.8',['x (m)','Force (N)',.1,x=>60*x,'m','N'],String.raw`
Sliding friction pointed against relative motion. A spring picks its direction another way.|What happens to the spring force when the block crosses equilibrium?|Measure signed extension
Attach a light spring to a fixed wall. Mark the natural length before moving the block.|Pull the block to the right of the mark. The extension is positive.|The spring now pulls left toward the natural length. Compression would reverse that direction.
Within the elastic range the restoring force is proportional to displacement from equilibrium.|F_x=-kx,\qquad \frac{dF_x}{dx}=-k|A force sensor reports magnitude in our plot. The signed force would have negative slope.
Take stiffness sixty newtons per meter. Stretch by one tenth of a meter.|F_x=-60(0.1)=-6\,\mathrm N|Six newtons points left. Multiplying stiffness by length leaves force units.
Double the extension and hold the block still with your hand.|F_x=-60(0.2)=-12\,\mathrm N|The spring pulls left with twelve newtons. Your hand must supply twelve to the right.
At maximum positive stretch, what vanishes for a freely oscillating block?|Velocity|Spring force|Extension is greatest.|Acceleration magnitude|Acceleration follows force.|Potential energy|Elastic energy grows with squared extension.
Why can the spring speed up a block moving left?|At positive extension the spring also pulls left.|Force and velocity point together before the equilibrium crossing, so instantaneous power is positive.`)
add('2.9',['Time (s)','v (m/s)',1,t=>8*(1-2**(-t)),'s','m/s'],String.raw`
A spring responded to position. Consider a liquid that responds to velocity instead.|Why can a sinking bead approach a steady speed?|Drag grows with speed
Drop a dense bead into a fluid. Choose downward positive. Include buoyancy in the constant effective weight.|Weight acts downward. The upward resistive force increases as the bead speeds up.|Near terminal speed the remaining acceleration becomes very small. Here we assume linear drag.
For constant effective weight and drag proportional to velocity, solve the first order equation from rest.|m\dot v=W_{eff}-bv,\qquad v=v_T(1-e^{-bt/m})|At terminal speed the two terms on the right balance. The gap to terminal speed decays exponentially.
Choose terminal speed eight and a gap that halves each second. This sets the ratio of drag coefficient to mass.|b/m=\ln 2\,\mathrm{s^{-1}},\quad v(1)=8(1-1/2)=4|After one second the bead travels at four meters per second, halfway to terminal speed.
After one more second, halve the remaining gap again. Do not double the speed.|v(2)=8(1-1/4)=6\,\mathrm{m/s}|Six meters per second leaves a gap of two. The smaller gain matches the smaller net force.
Which quantity approaches zero as speed approaches its limit?|Net force|Drag|Drag grows to balance effective weight.|Speed|Terminal speed is positive here.|Effective weight|The constant driving term remains.
Why does the time constant increase with mass at fixed drag coefficient?|The time constant equals mass divided by the drag coefficient.|A larger inertia produces less change per second for the same force imbalance, so the fractional gap decays more slowly.`)
add('2.10',['v (m/s)','a (m/s²)',2,v=>v*v/2,'m/s','m/s²'],String.raw`
The bead approached constant speed along a straight path. Bend the path into a circle.|Can speed stay constant while acceleration remains nonzero?|Velocity turns toward the next tangent
Mark the center of a horizontal circle and place a puck at its right edge.|The puck moves counterclockwise. Its velocity at this instant points straight up along the tangent.|The net force points inward. It changes the direction of velocity even though speed stays fixed.
Differentiate the velocity vector around the circle. The turning rate is speed over radius.|\omega=v/r,\qquad a_r=v\omega=v^2/r|Centripetal names the inward component of net acceleration. Identify the actual force supplying it.
Use radius two meters and speed two meters per second. Square the speed before dividing.|a_r=2^2/2=2\,\mathrm{m/s^2}|Two meters per second squared points toward the center at this instant.
Now double speed while keeping the same radius. The puck turns twice as quickly.|a_r=4^2/2=8\,\mathrm{m/s^2}|The larger velocity vector turns faster. Together those changes quadruple acceleration.
Cut the string on a smooth table. Which way does the puck initially travel?|Along the tangent|Radially outward|There is no outward push.|Radially inward|The inward tension disappeared.|Around the circle|A curved path requires an inward force.
Why does a purely radial force do no work during uniform circular motion?|Its instantaneous power vanishes.|The radial force is perpendicular to the tangential velocity, so their dot product is zero.`)
if(require.main===module)emit(2);module.exports=lessons;
