const {add,emit,lessons}=require('./cm-course.cjs');
add('5.1',['t (s)','ω (rad/s)',1,t=>6*t*t,'s','rad/s'],String.raw`
Our collision transferred motion between two spheres. Now paint a dot on one spinning wheel.|How fast is the painted mark turning at a particular instant?|Differentiate the angle
Mark the point at the right edge and set that radius to angle zero.|A counterclockwise quarter turn carries the dot to the top. Our angle reading increases.|Use radians and keep counting beyond a full revolution. Resetting every lap would introduce artificial jumps.
Differentiate angular position for angular velocity, then differentiate again for angular acceleration.|\theta=2t^3,\quad\omega=6t^2,\quad\alpha=12t|This separate encoder test starts at rest. Every second the angular acceleration increases.
After one second the angle is two radians. Its derivative gives a different reading.|\omega(1)=6\,\mathrm{rad/s}|Six radians per second is three times the average over the first second.
At two seconds the cubic angle rule gives sixteen radians. Evaluate its derivative at two.|\omega(2)=6(2)^2=24\,\mathrm{rad/s}|Twenty four radians per second is four times the first speed, consistent with a quadratic.
What is angular acceleration at one second?|12 rad/s²|6 rad/s²|Differentiate the speed rule first.|2 rad/s²|That number comes from position.|0 rad/s²|Initial acceleration vanishes, but time has advanced.
How do you recover the angular displacement from the speed plot?|Integrating this positive angular velocity gives angular displacement.|Each narrow strip contributes angular velocity times elapsed time. Integrating six times time squared gives twice time cubed.`)
add('5.2',['r (m)','v (m/s)',.2,r=>6*r,'m','m/s'],String.raw`
Our encoder read six radians per second. Keep that rate fixed and compare two painted dots.|Do both dots cover the same distance in one second?|Radius converts angle into length
Draw one rigid wheel. All its radii sweep the same angle during a given interval.|Mark one dot at the rim and another halfway from the axle.|The outer point travels twice as far along its circle. The velocity arrows are tangent to those circles.
Differentiate arc length at fixed radius to obtain tangential velocity.|s=r\theta,\quad v_t=r\omega,\quad a_t=r\alpha|The radial acceleration remains present even when the angular speed is constant.
Place the inner dot at twenty centimeters and convert that length to meters.|v=0.2(6)=1.2\,\mathrm{m/s}|The inner dot travels one point two meters along its circular path per second.
Move the mark to a radius of forty centimeters while holding the encoder reading fixed.|v=0.4(6)=2.4\,\mathrm{m/s}|The rim travels two point four meters per second. Doubling radius doubles the tangential speed.
At fixed angular speed, how does radial acceleration vary with radius?|Directly proportional|Inversely proportional|Substitute radius times angular speed for linear speed.|Constant|The two points have different speeds.|Zero|Only tangential acceleration vanishes here.
Why does a point at the axle have zero linear speed?|The radius at the rotation axis is zero.|Multiply the angular speed by zero lever distance. A point on the fixed axis sweeps no arc.`)
add('5.3',['Arm (m)','Torque (N m)',.2,r=>30*r,'m','N m'],String.raw`
The rim moved faster at larger radius. A longer wrench also changes how effectively we can turn something.|Which part of a pull produces rotation about a bolt?|Find the perpendicular distance
Locate the bolt at the wrench head. Measure each position from that pivot.|Mark the distance perpendicular to the force line. With a vertical force this distance is horizontal.|Pull upward on the right. The torque points out of the page by the right hand rule.
Torque is the cross product of position and force. Use the angle between the two vectors.|\vec\tau=\vec r\times\vec F,\quad \tau=rF\sin\phi|Our test uses a thirty newton perpendicular pull, so the sine factor is one.
Grip twenty centimeters from the pivot. Convert the arm length before multiplying.|\tau=0.20(30)=6\,\mathrm{N\,m}|Six newton meters is the counterclockwise torque. The sign agrees with the sketch.
Use a forty centimeter extension without changing force or direction.|\tau=0.40(30)=12\,\mathrm{N\,m}|The torque doubles to twelve newton meters. A longer handle gives greater leverage.
Aim the force along the handle through the pivot. Torque magnitude?|Zero|Maximum|The sine of zero vanishes.|Half the maximum|There is no perpendicular component.|Negative|A magnitude cannot be negative.
At thirty degrees to the forty centimeter handle, what torque magnitude results?|Six newton meters.|The sine of thirty degrees is one half, so the perpendicular force is fifteen newtons. Multiply by zero point four meters.`)
add('5.4',['L (m)','I (kg m²)',1,L=>L*L,'m','kg m²'],String.raw`
Moving your hand away from the bolt increased torque. Moving mass outward changes resistance to rotation too.|How do we sum contributions along an entire rod?|Weight each slice by distance squared
Pivot a uniform rod about one end with the axis perpendicular to its length.|Take a thin slice at distance x. Its mass equals linear density times thickness.|Multiply that tiny mass by the square of its distance from the axis. Then include every slice.
Integrate over the rod with constant density equal to total mass divided by length.|I=\int_0^L x^2\frac{M}{L}\,dx=\frac{ML^2}{3}|The result is smaller than mass times length squared because most material sits closer than the far tip.
A uniform three kilogram rod measures one meter. Substitute into the expression.|I=3(1)^2/3=1\,\mathrm{kg\,m^2}|One kilogram meter squared is one third the value for a point mass at the end.
Redistribute that same three kilograms uniformly along two meters.|I=3(2)^2/3=4\,\mathrm{kg\,m^2}|Doubling length at fixed mass quadruples rotational inertia. Linear density has halved.
Where is the parallel axis theorem shift measured from?|Center of mass axis|Any two axes|One must pass through the center of mass.|The far tip only|Identify the center first.|The floor|The reference is fixed by mass distribution.
Find the inertia of the two meter rod about its center, parallel to the first axis.|One kilogram meter squared.|Subtract mass times the squared one meter shift from the end value of four. Moving toward the center reduces inertia.`)
add('5.5',['Load (N)','Support (N)',6,F=>F*5/3,'N','N'],String.raw`
Shift the rod pivot away from its midpoint. Treat the beam as light compared with two loads.|Can it stay level with different forces at the ends?|Balance forces and torques
Mark the pivot with a triangle. Take counterclockwise torque as positive.|Hang the first load two meters left of the pivot. Its downward force gives positive torque.|Place a second load three meters right. The pivot pushes upward with zero moment about itself.
Static equilibrium requires both resultant force and resultant torque to vanish.|2F_L=3F_R,\qquad N=F_L+F_R|Balancing moments fixes the load ratio. Vertical balance then gives the support reading.
Hang six newtons on the left. Twelve newton meters must be balanced on the right.|F_R=12/3=4\,\mathrm N,\quad N=6+4=10\,\mathrm N|The longer arm needs less force. Ten newtons supports both loads.
Double the left force to twelve newtons and rebalance the beam.|F_R=24/3=8\,\mathrm N,\quad N=12+8=20\,\mathrm N|The pivot reading doubles to twenty newtons, matching the combined downward force.
Why choose the support as torque origin?|Support moment is zero|Support force is zero|The support still carries both loads.|Gravity disappears|Weights still act on the beam.|Lever arms become equal|The chosen distances stay two and three.
Would the torque sum vanish about another fixed point?|Yes, for this beam in static equilibrium.|Changing origin adds a torque term proportional to the net force, which is zero here.`)
add('5.6',['τ (N m)','α (rad/s²)',2,T=>T/2,'N m','rad/s²'],String.raw`
The balanced beam had zero resultant torque. Give a fixed pulley an unbalanced turn.|How does torque determine the rate of change of angular velocity?|Use inertia about the actual axle
Mount a drum on a fixed axle. Neglect bearing friction and mark the center.|A hanging mass pulls a light string wound around the drum. Tension acts tangentially.|The string exerts a clockwise torque. Choose clockwise positive and consider the drum alone.
For fixed rotational inertia the net axial torque equals inertia times angular acceleration.|\tau_{net}=I\frac{d\omega}{dt},\qquad Tr=I\alpha|Here the torque comes from tension at the rim. The hanging weight acts directly on the mass.
Take rotational inertia two kilogram meters squared. Apply two newton meters of torque.|\alpha=2/2=1\,\mathrm{rad/s^2}|Angular velocity gains one radian per second during each second of constant torque.
Increase the measured net torque to four newton meters. Keep the drum unchanged.|\alpha=4/2=2\,\mathrm{rad/s^2}|Two radians per second squared is twice the earlier acceleration. The inertia sets the slope.
A string unwinds without slipping. Which condition links accelerations?|a = rα|a = α/r|Multiply by length to get linear units.|a = rω|That expression gives speed.|a = rω²|That is the radial acceleration of a rim point.
Why is tension smaller than weight for a downward accelerating hanging mass?|A downward net force must remain on the mass.|Weight minus tension equals mass times its positive downward acceleration. Equal forces would give zero acceleration.`)
if(require.main===module)emit(5);module.exports=lessons;
