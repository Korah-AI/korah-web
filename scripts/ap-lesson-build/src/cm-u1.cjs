const {add,emit,lessons}=require('./cm-course.cjs');
add('1.1',['Leg (m)','Norm (m)',3,x=>5*x/3,'m','m'],String.raw`
Our survey rover takes two turns to get home. Its odometer and its map give different answers.|Which reading tells us how far the rover ended up from its starting point?|Components make a vector
Follow the front camera down the test track. We’ll use east and north as perpendicular axes.|Translate the two arrows without rotating them. Place the second tail at the first tip.|The diagonal joins the initial tail to the final tip. Its length is a scalar.
Perpendicular components add by the Pythagorean rule when we compute magnitude.|\vec r=x\hat i+y\hat j,\quad \lvert\vec r\rvert=\sqrt{x^2+y^2}|The diagonal has to be shorter than the sum of both legs. Use that as a quick check before you move on.
Drive three meters east and four north. Square both distances before adding.|\sqrt{3^2+4^2}=\sqrt{25}=5\,\mathrm m|Five meters separates the endpoints, even though the wheels traveled seven.
Keep the north leg four thirds of the east leg. Double the first trip.|\sqrt{6^2+8^2}=10\,\mathrm m|Both components doubled, so the diagonal also doubled. The direction stayed fixed.
Reverse only the north leg. What changes?|Direction only|Length only|Squaring erases the component sign.|Both|Sketch the reflection across the east axis.|Neither|North and south point opposite ways.
Why can a closed route have positive distance?|The displacement vector vanishes when the endpoints coincide.|Signed component changes cancel, but every nonzero segment adds positive length.`)
add('1.2',['Time (s)','Speed (m/s)',1,t=>3*t*t,'s','m/s'],String.raw`
Our rover’s first diagonal measured five meters. Set the position counter to zero for a new straight run.|How could a series of positions tell us the speed right now?|Zoom in on the slope
These snapshots show the same rover at equal intervals. Read positive position toward the right.|The gaps increase, so the average velocity is increasing over successive intervals.|Shrink the interval around a single moment. The limiting slope gives velocity.
Differentiate position once for velocity and twice for acceleration.|x=t^3,\quad v=3t^2,\quad a=6t|We’re using seconds and meters. Velocity stays positive after launch, so its magnitude equals speed.
At one second, differentiate the position rule before substituting the time.|v(1)=3(1)^2=3\,\mathrm{m/s}|Three meters per second is the speed now. The first second averaged just one.
Two seconds after launch, evaluate both derivatives at the new time.|v(2)=12\,\mathrm{m/s},\quad a(2)=12\,\mathrm{m/s^2}|The two twelves have different units. Doubling time quadrupled speed but only doubled acceleration.
Shift the position origin by five meters. What changes?|Position only|Velocity only|Differentiate a constant offset.|Acceleration only|The second derivative also drops the constant.|All three|The gaps between snapshots are unchanged.
How can we recover position from velocity?|Integrate velocity from the start to the desired time and add the initial position.|The integral gives displacement. The derivative erased the original position, so we need that boundary value.`)
add('1.3',['Time (s)','v (m/s)',1,t=>4-2*t,'s','m/s'],String.raw`
Last time both derivatives read twelve at two seconds. Now let the velocity itself cross zero.|What does the area under a velocity graph measure when motion reverses?|Signed area tracks displacement
A ball rolls right along a marked track. Our clock starts at four meters per second.|The rightward velocity arrow shortens. Each second we lose two meters per second.|Once velocity becomes negative, displacement starts decreasing. Distance still accumulates.
Add signed strips under velocity to find displacement. Use absolute velocity for distance.|v=4-2t,\quad \Delta x=\int_0^T v\,dt|Each strip has units of meters per second times seconds. That gives meters.
At one second velocity is two. Average the endpoint velocities for this straight line.|v(1)=2,\quad \Delta x=\tfrac12(4+2)(1)=3\,\mathrm m|Three meters makes sense because speed stayed between two and four.
At two seconds the graph meets zero. Check the triangular area by integration.|v(2)=0,\quad [4t-t^2]_0^2=4\,\mathrm m|Four meters is the turning position relative to launch. The slope remains negative.
How far does the ball travel in the first three seconds?|5 m|3 m|That is the signed displacement.|4 m|Include the return leg.|6 m|Use half the base times height for each triangle.
Over four seconds, compare displacement with distance.|Displacement is zero, while the ball covers eight meters.|The two triangles each have area magnitude four. Their signs cancel for displacement and both count toward distance.`)
add('1.4',['Deck (m/s)','Lab (m/s)',1,u=>u+2,'m/s','m/s'],String.raw`
Our ball crossed zero velocity. Would a camera on a moving platform see it stop at that same moment?|How do two observers combine their speed readings?|Name both frames
Here’s a platform on rollers. Let its rightward velocity relative to the lab be constant.|A tiny rover drives right at two meters per second relative to the deck.|Add the platform arrow to the rover arrow. The long arrow describes motion relative to the lab.
Differentiate the sum of two position vectors in nonrotating frames.|x_{RL}=x_{RD}+x_{DL},\quad v_{RL}=v_{RD}+v_{DL}|The deck index appears in the middle twice. That helps us keep the frame order straight.
Set the deck to one meter per second rightward. Both contributions have positive signs.|v_{RL}=2+1=3\,\mathrm{m/s}|A lab camera sees three meters each second, more than either contribution alone.
Increase the constant deck speed to two meters per second. The rover keeps its setting.|v_{RL}=2+2=4\,\mathrm{m/s}|The lab reading goes up by exactly the change in deck velocity.
Now drive left at two relative to that deck. Lab velocity?|0 m/s|4 m/s|Left is negative here.|−2 m/s|That is the reading on board.|2 m/s|Include the rover’s leftward velocity too.
Why do these frames agree on acceleration?|Their relative velocity is constant and their axes do not rotate.|Taking one more derivative removes the constant deck velocity, leaving the same rover acceleration.`)
add('1.5',['Time (s)','Height (m)',1,t=>20*t-5*t*t,'s','m'],String.raw`
The deck added a horizontal velocity. Suppose a ball leaves it while moving upward too.|Can we predict a three dimensional trajectory one direction at a time?|Separate the components
We’ll draw the vertical plane containing the launch. The ball starts at our height origin.|Resolve the launch velocity into horizontal and vertical components. Neglect air resistance.|At the top the vertical speed vanishes. Gravity continues downward, and horizontal motion continues.
Integrate each component of acceleration with its own initial velocity.|\vec a=(0,0,-10),\quad\vec v=(3,4,20-10t)|Take the third axis upward and approximate gravity by ten meters per second squared.
After one second, horizontal changes are three and four meters. Integrate vertical velocity separately.|\vec r(1)=(3,4,20-5)\,\mathrm m|The ball rises fifteen meters. Its horizontal displacement has magnitude five meters, just like our rover diagonal.
At two seconds vertical velocity is zero. Evaluate height using the same time.|z(2)=20(2)-5(2)^2=20\,\mathrm m|Twenty meters is the maximum. Horizontal speed remains five meters per second throughout.
What is the speed at the highest point?|5 m/s|0 m/s|Only the vertical component vanished.|7 m/s|Combine perpendicular components quadratically.|20 m/s|That was the initial vertical component.
When does it return to launch height, and what is the horizontal range?|The nonzero return time is four seconds and the range is twenty meters.|Set twenty times time minus five times time squared to zero. Multiply the positive root by horizontal speed five.`)
if(require.main===module)emit(1);module.exports=lessons;
