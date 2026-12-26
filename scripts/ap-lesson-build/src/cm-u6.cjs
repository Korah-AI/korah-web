const {add,emit,lessons}=require('./cm-course.cjs');
add('6.1',['ω (rad/s)','K (J)',2,w=>w*w,'rad/s','J'],String.raw`
Our pulley had rotational inertia two. Keep that pulley and ask how much work it takes to spin it up.|Why does a spinning object store energy even when its center stays put?|Sum energy over the wheel
Take the disk apart mentally into many tiny masses. They share a single angular speed.|Mark one piece at the rim and one halfway out. The outer piece travels faster.|Twice the linear speed means four times the kinetic energy for pieces of equal mass.
Substitute linear speed equal to radius times angular speed. Sum over every piece.|K=\sum\tfrac12 m_i r_i^2\omega^2=\tfrac12 I\omega^2|The sum of mass times radius squared is exactly our rotational inertia about this axis.
Set the speed to two radians per second. The factor of one half cancels the inertia value of two.|K=\tfrac12(2)(2)^2=4\,\mathrm J|Four joules is the work required from rest if the axle dissipates no energy.
Spin the same disk at four radians per second. Keep the axis fixed.|K=\tfrac12(2)(4)^2=16\,\mathrm J|Sixteen joules means the drive supplied twelve additional joules between these two speeds.
Reverse rotation without changing speed. What happens to energy?|Unchanged|It becomes negative|Squaring removes the sign.|It vanishes|Compare the two final states.|It doubles|The magnitude stayed fixed.
Why does moving equal masses outward raise energy at fixed angular speed?|Rotational inertia increases.|Each mass contributes in proportion to squared radius. Faster linear motion requires additional kinetic energy.`)
add('6.2',['θ (rad)','Work (J)',1,x=>3*x*x,'rad','J'],String.raw`
Our last drive added twelve joules. Let the drive torque change as a wheel turns.|How can we find the angle needed for that much work?|Sum torque over angular steps
A cord follows a drum without slipping. Choose clockwise positive for this run.|A downward pull on the right produces positive torque. Each turn releases more cord.|The arc length for a tiny turn is radius times angle. Multiply that by the tangential force.
Integrate torque with respect to angle. In this test torque grows as six times angle.|W=\int_0^\theta6u\,du=3\theta^2|Use radians and a fixed axis. A negative torque would remove energy during this positive turn.
After one radian the torque reaches six newton meters. Its average over the turn is three.|W=\tfrac12(6)(1)=3\,\mathrm J|The triangular area gives three joules. Using final torque alone would double the result.
Continue to two radians from the start. Evaluate the same antiderivative.|W=3(2)^2=12\,\mathrm J|The drive supplied exactly our target twelve joules. The second radian alone accounted for nine.
What does the slope of the work curve equal?|Torque|Power|Differentiate with respect to time to get power.|Angular momentum|Torque integrated over time gives a momentum change.|Inertia|Inertia depends on mass distribution.
How can a torque be present but transfer no energy?|The object can remain at a fixed angle.|Angular displacement vanishes. Equivalently instantaneous power is torque times angular velocity, which is zero.`)
add('6.3',['Time (s)','ΔL (N m s)',1,t=>5*t,'s','N m s'],String.raw`
Torque integrated over angle gave work. This time let a clock run while the wheel receives a push.|What does the time integral of torque measure?|Track angular impulse
A fixed axle passes through the center of a wheel. Choose it as our reference point.|A moving pellet hits tangentially near the top. Its line of motion misses the axis.|The pellet delivers clockwise angular momentum. For the calculation take clockwise as positive.
External torque is the time derivative of angular momentum about a fixed inertial origin.|\Delta L=\int\tau_{ext}\,dt,\qquad \vec L=\vec r\times\vec p|For a controlled comparison replace the brief impact with a drive supplying five newton meters.
Apply that constant torque for one second. Start with the wheel at rest.|\Delta L=5(1)=5\,\mathrm{N\,m\,s}|Five newton meter seconds is an angular impulse. The extra factor of time distinguishes it from torque.
Extend the application to two seconds. The torque stays constant throughout.|\Delta L=5(2)=10\,\mathrm{N\,m\,s}|Ten units of angular momentum are added. Doubling duration doubles the area under a flat torque trace.
Aim the pellet directly through the center. Incoming angular momentum about that center?|Zero|Maximum|The impact parameter vanishes.|Equal to linear momentum|Check the missing distance factor.|Negative|The cross product vanishes for parallel directions.
Why can an axle deliver force without changing angular momentum about its center?|Its moment arm about that center is zero.|A force applied at the reference point contributes no torque. Assume the bearing supplies no frictional couple.`)
add('6.4',['I (kg m²)','ω (rad/s)',1,I=>12/I,'kg m²','rad/s'],String.raw`
We added ten units of angular momentum with a motor. Now remove the motor entirely.|How can rotation get faster without any external twisting force?|Keep total angular momentum fixed
A skater turns about a vertical axis on a nearly frictionless support. Include the weights with the skater.|Extended arms put the weights far from the axis. Their rotational inertia is large.|Pull the weights inward symmetrically. Inertia falls, and angular speed must rise.
Negligible external axial torque preserves angular momentum. Use twelve units for this test.|L_z=I\omega=12,\qquad \omega=12/I|Internal forces can do work even though they cannot change total angular momentum.
Start with arms tucked and rotational inertia one kilogram meter squared.|\omega=12/1=12\,\mathrm{rad/s}|Twelve radians per second is the fastest of our three plotted settings.
Extend the arms until inertia doubles. There is no appreciable outside torque.|\omega=12/2=6\,\mathrm{rad/s}|The speed halves to six radians per second. Multiplication recovers the same angular momentum.
At fixed angular momentum, halve inertia. What happens to energy?|It doubles|It halves|Speed also changes.|It stays fixed|Internal work can change energy.|It quadruples|The inertia itself also halves.
Where does the extra kinetic energy come from as arms move inward?|The skater does internal work.|At fixed angular momentum the energy equals angular momentum squared over twice the inertia, so muscles supply energy as inertia falls.`)
add('6.5',['v (m/s)','Total K (J)',2,v=>1.5*v*v,'m/s','J'],String.raw`
The skater rotated about a fixed spot. Let the axis travel with a rolling disk.|How do we count translation and rotation without double counting motion?|Follow the contact point
Mark a disk rolling right without slipping on a stationary floor. Its center translates right.|At the top, the rotational contribution points right too. The two velocities add.|At the bottom they cancel. The contact point is instantaneously at rest relative to the floor.
For a uniform solid disk combine center of mass energy with spin energy about its center.|v=R\omega,\quad I=\tfrac12 MR^2,\quad K=\tfrac34 Mv^2|Our disk has mass two kilograms. The rolling condition removes the radius from the energy expression.
At two meters per second, translation contributes four joules. Rotation contributes half as much.|K=4+2=6\,\mathrm J|Six joules exceeds the translation energy alone. Both types of motion matter.
At four meters per second, find the two contributions again.|K=16+8=24\,\mathrm J|Twenty four joules is four times the first total. The energy split stays the same.
Center speed is four meters per second. Speed at the top?|8 m/s|4 m/s|Include rotation at the top.|0 m/s|That describes the bottom point.|2 m/s|The components add here.
Would a thin hoop have the same energy at equal mass and speed?|The hoop has more kinetic energy.|It has larger inertia relative to mass times squared radius, so rolling adds more rotational energy for the same center speed.`)
add('6.6',['Radius (R)','v (km/s)',1,r=>6/Math.sqrt(r),'R','km/s'],String.raw`
The top of a rolling disk moved twice as fast as its center. Satellites also travel around a center.|Why does a higher circular orbit have a lower speed?|Gravity supplies the turning force
Draw a spherical planet and a circular orbit well beyond its surface. Use a fixed reference length R.|Place a satellite on the right. Its instantaneous velocity is tangent to the circle.|Gravity points toward the center. It changes the direction of velocity throughout this circular orbit.
Equate gravitational attraction to the required radial force. The satellite mass cancels.|\frac{GMm}{r^2}=\frac{mv^2}{r},\quad v=\sqrt{GM/r}|The reference radius is measured from the center. It is larger than the planet radius.
Choose a planet for which the gravitational parameter divided by reference radius is thirty six in squared kilometers per second squared.|v(R)=\sqrt{36}=6\,\mathrm{km/s}|At one reference radius the circular speed is six kilometers per second.
Now double the radius. Compare circular orbits after any transfer maneuvers have finished.|v(2R)=\sqrt{18}\approx4.2426\,\mathrm{km/s}|The speed drops by a factor of square root two. A longer orbit also means more distance to cover.
Multiply orbital radius by four. What happens to the period?|It grows eightfold|It quadruples|The satellite is slower as well.|It doubles|Include the entire circumference.|It halves|That describes the speed.
Why does gravity do no work in the circular orbit?|The radius and speed remain fixed.|The instantaneous displacement is tangential and the gravitational force is radial, so every dot product is zero.`)
if(require.main===module)emit(6);module.exports=lessons;
