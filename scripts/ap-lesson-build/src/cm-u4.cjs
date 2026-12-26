const {add,emit,lessons}=require('./cm-course.cjs');
add('4.1',['v (m/s)','p (kg m/s)',2,v=>3*v,'m/s','kg m/s'],String.raw`
Our three kilogram load reached four meters per second. This time keep track of the direction too.|Can two moving vehicles have zero total momentum?|Add signed momenta
Put two carts on a level track and choose east as positive. The left cart has mass three kilograms.|Add a payload to the other cart so its mass becomes six kilograms.|Send them toward each other. Keep the sign of each velocity when you multiply by mass.
Momentum is a vector. The time derivative of total momentum is the external resultant.|\vec p=m\vec v,\qquad \frac{d\vec P}{dt}=\vec F_{ext}|Positive and negative components can cancel even when both kinetic energies are positive.
Run the light cart at two meters per second east. Multiply by three kilograms.|p_x=3(2)=6\,\mathrm{kg\,m/s}|Six units of momentum point east. One meter per second west for the heavier cart would cancel it.
Now send the light cart east at four meters per second. Check a westward speed of two for the heavy cart.|p_1=12,\quad p_2=-12,\quad P=0|The first reading doubles to twelve. Their sum is zero, so the center of mass stays still.
At zero total momentum, what must also be zero for these carts?|Center of mass velocity|Total kinetic energy|Each moving cart has positive energy.|Every velocity|Opposite momenta can cancel.|Each mass|The two masses remain positive.
How does the momentum of a fixed mass change under constant net force?|Momentum changes linearly with time.|Its time derivative equals the constant net force, so integrating adds force times elapsed time to the initial value.`)
add('4.2',['Time (s)','Impulse (N s)',1,t=>4*t*t,'s','N s'],String.raw`
The fast cart carried twelve units of momentum. Imagine bringing that cart to a stop with a bumper.|How can a force that changes throughout contact stop the cart?|Impulse accumulates over time
The incoming object approaches a padded wall. Focus on horizontal motion.|At impact the padding compresses. A force sensor measures the contact force during compression.|The contact force points left. To simplify the plot we’ll measure impulse magnitude in that direction.
Integrate force over time to get momentum change. Consider a separate test with force magnitude eight times time.|J=\int_0^T8t\,dt=4T^2|Assume contact lasts throughout the interval. The force never changes direction during the model ramp.
End the test at one second. Force has climbed from zero to eight newtons.|J=\tfrac12(1)(8)=4\,\mathrm{N\,s}|The triangular area is four newton seconds. Eastward momentum decreases by four units.
Let the ramp run for two seconds instead. Force now reaches sixteen newtons.|J=\int_0^2 8t\,dt=16\,\mathrm{N\,s}|Sixteen newton seconds is four times the first impulse. Both duration and peak doubled.
What impulse stops an eastward momentum of twelve units?|12 N s west|12 N s east|That adds to the incoming momentum.|0 N s|Final momentum is zero. The change is not.|24 N s west|This reverses the original momentum.
Why does longer stopping time reduce average force magnitude for a one direction stop?|The required momentum change stays fixed.|Average force equals impulse divided by contact duration, so doubling duration halves its magnitude.`)
add('4.3',['v in (m/s)','v out (m/s)',3,v=>2*v/3,'m/s','m/s'],String.raw`
The wall delivered an external impulse. Replace it with a cart that can roll away.|When can we ignore the large forces during impact?|Choose the pair as one system
The approaching cart has mass two kilograms. A one kilogram cart waits at rest on a level track.|The two carts latch during contact. Consider a short enough time to neglect external horizontal impulse.|They leave together. Their internal impulses cancel in the sum even though each velocity changed.
Integrate the external resultant for both carts. Zero horizontal impulse preserves horizontal momentum.|2u+1(0)=(2+1)v,\quad v=2u/3|They must share one final speed because of the latch. This extra condition closes the problem.
Send in the two kilogram cart at three meters per second. Initial momentum is six.|v=6/3=2\,\mathrm{m/s}|Two meters per second lies between zero and the incoming speed. That is a useful check.
Repeat with six meters per second at launch. No masses change.|v=2(6)/3=4\,\mathrm{m/s}|The shared speed doubles to four. The same fraction of incoming speed survives.
Which statement describes the collision?|Momentum conserved, kinetic energy falls|Both conserved|Sticking removes relative motion.|Only kinetic energy conserved|The combined external impulse vanishes.|Neither conserved|Energy transfer does not imply momentum loss.
What fraction of incoming kinetic energy remains after sticking?|Two thirds of the kinetic energy remains.|Divide half times three times the square of two thirds of the initial speed by half times two times initial speed squared.`)
add('4.4',['v in (m/s)','Loss (J)',2,v=>v*v/2,'m/s','J'],String.raw`
The latch left two thirds of the original kinetic energy. Change the experiment to equal masses.|Can the same starting momentum produce different final speeds?|Compare two collision rules
Use two identical two kilogram spheres on a frictionless line. The target starts at rest.|In a perfectly elastic head on collision, the incoming sphere gives its velocity to the target.|Momentum and kinetic energy both check out. Our comparison graph will track what is lost if they stick instead.
When equal masses stick, momentum gives half the incoming speed. Subtract final kinetic energy from initial energy.|K_i=u^2,\quad K_f=\tfrac12(4)(u/2)^2=u^2/2|Loss means energy transferred away from bulk motion. Total energy still balances.
Let the incoming speed be two meters per second. The combined mass leaves at one.|K_i-K_f=4-2=2\,\mathrm J|Two joules transfers to internal forms when they stick. Elastic contact would lose zero.
Double the incoming speed to four. The latched pair leaves at two meters per second.|K_i-K_f=16-8=8\,\mathrm J|The loss quadruples to eight joules even though the missing fraction remains one half.
In the elastic test which sphere moves afterward?|Only the target|Both at half speed|That describes sticking.|Only the incoming sphere backward|Momentum would reverse.|Neither|Initial momentum was nonzero.
Could the two spheres stick and conserve kinetic energy for a nonzero incoming speed?|No. Their shared speed would halve the kinetic energy.|Momentum fixes the common speed at half the initial speed. Substitution into the kinetic energy expression gives half the original value.`)
if(require.main===module)emit(4);module.exports=lessons;
