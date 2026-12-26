const {add,emit,lessons}=require('./cm-course.cjs');
add('3.1',['v (m/s)','K (J)',2,v=>v*v,'m/s','J'],String.raw`
The puck kept circling at fixed speed. Its direction changed while one useful number stayed fixed.|How much energy goes with motion through the lab?|Speed enters twice
Compare two identical rovers on a straight track. Measure them in one inertial frame.|The second velocity arrow is twice as long. Predict what happens to the kinetic energy.|Four tiles match the fast rover for every one on the slow rover. Let’s see why.
Integrate mass times velocity with respect to velocity for a fixed mass.|\int_0^v mu\,du=\tfrac12mv^2=K|This scalar is nonnegative. Its numerical value depends on which inertial observer reports the speed.
Choose mass two kilograms and speed two meters per second. Half the mass is one kilogram.|K=\tfrac12(2)(2)^2=4\,\mathrm J|Four joules is the net work needed to reach this speed from rest.
Keep the same rover but reach four meters per second instead.|K=\tfrac12(2)(4)^2=16\,\mathrm J|Sixteen joules is four times the first result. The extra work from the first speed is twelve joules.
Reverse direction without changing speed. What happens to kinetic energy?|Same value|Changes sign|The velocity is squared.|Drops to zero|Compare the final speed to the initial speed.|Doubles|A reversal need not change speed.
What does a second observer moving with the rover measure?|The comoving inertial observer measures zero translational kinetic energy at that moment.|Relative velocity is zero there. Squaring the relative speed gives zero even though the lab measures positive energy.`)
add('3.2',['x (m)','Work (J)',1,x=>2*x*x,'m','J'],String.raw`
Twelve extra joules sped up our rover. Suppose a motor supplies work by stretching a spring slowly.|How can we account for a pull that keeps changing?|Add tiny force contributions
Start with an unstretched spring and a smooth horizontal guide. Move the block slowly enough to ignore kinetic energy changes.|Each increase in extension demands a stronger pull. Think of splitting the path into tiny steps.|The external pull and displacement agree in direction. The spring pulls the opposite way.
Integrate the force component along the path. Here stiffness is four newtons per meter.|W_{pull}=\int_0^x4s\,ds=2x^2|Multiplying final force by the full displacement would count the peak force even at the start.
At one meter extension the final force is four newtons. Its average is two.|W=\tfrac12(4)(1)=2\,\mathrm J|Two joules entered through the external pull. Spring work has the opposite sign.
Stretch from natural length to two meters. Evaluate the integral with the new limit.|W=[2s^2]_0^2=8\,\mathrm J|Eight joules is four times the first result because both average force and distance doubled.
How much work does the spring do from one to two meters?|−6 J|+6 J|The spring opposes this displacement.|−8 J|Subtract the work already done over the first meter.|−2 J|That applies only to the first interval.
Why does the normal force do zero work here?|The guide exerts a force perpendicular to each horizontal step.|The dot product with every displacement vanishes, so their integral also vanishes.`)
add('3.3',['x (m)','U (J)',1,x=>x*x,'m','J'],String.raw`
The spring took in eight joules. Where do we keep track of energy that can be recovered?|Can we read a force directly from the shape of a potential well?|Force is negative slope
Picture a smooth bowl with a bead at its lowest point. That shape will guide us through an energy graph.|Raise the bead on the right side. Potential increases and gravity points downward.|The downslope component tends to return the bead toward the bottom. Now use a one dimensional potential.
For a conservative force along one coordinate, differentiate potential and reverse the sign.|U(x)=x^2,\quad F_x=-dU/dx=-2x|We use meters and joules. Each joule per meter of slope is a newton of force.
At one meter to the right the potential is one joule. Evaluate the slope separately.|U(1)=1\,\mathrm J,\quad F_x(1)=-2\,\mathrm N|A positive slope means a leftward force, toward the minimum.
At two meters the stored energy increases to four joules.|U(2)=4\,\mathrm J,\quad F_x(2)=-4\,\mathrm N|Doubling distance quadrupled potential but only doubled force magnitude.
Add five joules to the entire potential. Which changes?|The energy reference|The force|A constant has zero derivative.|The equilibrium position|The minimum keeps its location.|The slope|Vertical translation preserves slope.
How can we tell that equilibrium at zero is stable?|Small displacements produce forces back toward zero.|The first derivative vanishes there and the second derivative is positive, so the potential has a local minimum.`)
add('3.4',['Drop (m)','v (m/s)',5,h=>Math.sqrt(20*h),'m','m/s'],String.raw`
The potential well had a stable bottom. Release a small sliding bead from rest above that point.|Does the shape of a smooth ramp determine the final speed?|Compare energy at two heights
Choose a frictionless ramp and a bead that slides without rotational energy.|Measure the vertical drop. Gravitational potential decreases even as the normal force changes direction.|At the bottom all the lost gravitational energy has become kinetic energy.
For the bead and Earth together mechanical energy is conserved under these assumptions.|mgh=\tfrac12mv^2,\qquad v=\sqrt{2gh}|The mass cancels. Use ten meters per second squared for gravity and keep the positive speed root.
A five meter drop gives one hundred square meters per second squared under the radical.|v=\sqrt{2(10)(5)}=10\,\mathrm{m/s}|Ten meters per second agrees with the speed from an equal vertical free fall.
Double the drop to ten meters. Keep the release speed zero.|v=\sqrt{200}\approx14.1421\,\mathrm{m/s}|Speed grows by the square root of two. The kinetic energy itself doubles.
Change ramp shape at the same drop. What is guaranteed unchanged?|Final speed|Travel time|Different profiles produce different accelerations.|Normal force|Curvature affects the contact force.|Path length|A longer ramp can give the same vertical change.
How would sliding friction change the comparison?|Final speed is lower than the smooth ramp prediction.|Some mechanical energy transfers to thermal energy. The amount depends on friction integrated along the path.`)
add('3.5',['Time (s)','Power (W)',1,t=>18*t,'s','W'],String.raw`
Our bead gained kinetic energy. Two machines can supply that same energy over different times.|What does an instantaneous power reading measure?|Work delivered each second
A motor pulls a three kilogram load on a rough guide with a constant nine newton force.|At launch from rest the force is already present. The speed is still zero.|As the load speeds up the same pull covers more distance during each short time interval.
Differentiate work with respect to time. The force component parallel to velocity sets the power.|P=\frac{dW}{dt}=\vec F\cdot\vec v|Take resistance to be three newtons throughout the run. The net accelerating force is six newtons.
Acceleration is two meters per second squared. After one second our motor is pulling at a speed of two meters per second.|P_{motor}(1)=9(2)=18\,\mathrm W|Eighteen watts measures motor power. Some of it compensates for resistance.
At two seconds the speed is four meters per second. The force remains constant.|P_{motor}(2)=9(4)=36\,\mathrm W|Thirty six watts doubles the initial reading because the speed doubled.
At four meters per second what is the net power?|24 W|36 W|Include the opposing force.|12 W|That is the magnitude of frictional power.|0 W|The load still accelerates.
How much work does the motor do over the first two seconds?|Motor work is thirty six joules.|Integrate eighteen times time from zero to two seconds. Equivalently the triangular power area has base two and height thirty six.`)
if(require.main===module)emit(3);module.exports=lessons;
