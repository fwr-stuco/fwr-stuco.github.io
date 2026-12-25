// Readings are keyed by topic so they can be reused across semesters.
const readings = {
  intro: {
    intro: "What makes a machine a robot? A remote-controlled car, a thermostat and a rover on Mars can all respond to signals, yet the decisions they make on their own are very different. This semester we’ll explore that difference by building up the abilities of one small robot, Romi.",
    goal: "By the end of this reading, you’ll be able to follow a signal from a sensor to a motor and explain how the resulting movement changes what the robot senses next. You’ll also know what to look for when Romi’s behavior surprises you.",
    heading: "How does Romi decide which way to turn?",
    lab: "During the Roboclub tour, choose a robot and ask a teammate to describe one thing it does. Trace that action backward together. Which part moved, what command could have made it move, and what information would the controller have needed to choose that command?",
    more: "Draw the same loop for an elevator. A passenger presses a button on the third floor while the car is already on its way to the fifth. Which signals tell the controller where people want to go, and which tell it where the car actually is? Think about how the controller could check that it stopped in the right place.",
    text: "Imagine Romi following a flashlight across the floor. If you cover the left light sensor, Romi might turn even though you haven’t moved the flashlight. To understand why, follow the signal from the light hitting the robot to the wheels turning beneath it.",
    example: "Each photoresistor responds to the light that reaches it, and a circuit turns that response into a voltage. The microcontroller samples both voltages so the controller can compare the readings and decide how fast to drive each wheel. As Romi turns, the light hits the sensors from a different angle. That changes the next pair of readings, bringing us back to the start of the loop.",
    detail: "When you’re trying to figure out why Romi made a particular move, it helps to ask what you can observe at each step. For example, you could have an LED light up when Romi detects a button press, even with the motors off. An encoder can tell you whether a wheel turned, but if the wheel slips on a smooth floor, Romi might barely move. On the tour, see if you can spot an input, an output and something you’d need an extra sensor to measure.",
    prompt: "Suppose one lamp turns on at a preset time each evening and another uses a light sensor. If a storm darkens the sky at noon, how could you tell which lamp is which?",
    api: "start"
  },
  motion: {
    intro: "A car usually turns by pointing its front wheels in a new direction. Romi’s wheels stay pointed straight ahead, yet it can follow a curve or spin around without moving across the floor. The trick is that each wheel has its own motor, so your program can give them different jobs.",
    goal: "You’ll learn to predict the shape of a path from the speeds of the two wheels. We’ll also connect that prediction to an Arduino sketch so you can tell whether an unexpected movement came from your instructions or from the way the robot responded.",
    heading: "How does a robot steer with two wheels?",
    lab: "Before attempting a full square, mark where you expect one straight segment to end. Run the same command three times from the same spot and compare the endpoints. If Romi always stops short, you have a different problem from a robot that travels a different distance every time.",
    more: "Imagine two robots running the same timed sketch, one with fresh batteries and one with nearly drained batteries. How could you tell when each wheel had actually covered the intended distance? Sketch a version of the experiment that uses encoder counts, then consider what would happen if one wheel slipped.",
    text: "Think of a pencil attached halfway between Romi’s wheels. What shape would it draw as the wheels turn? The pencil moves forward at the average of the two wheel speeds, while the difference between them determines how quickly Romi turns. The faster wheel travels around the outside of a curve. If the wheels spin equally fast in opposite directions, Romi pivots around the pencil.",
    example: "Suppose the left wheel travels at 6 cm/s and the right at 12 cm/s. In one second, the pencil traces a 9 cm arc while the right wheel travels 6 cm farther than the left. If the wheels are 15 cm apart, dividing that difference by the spacing gives a heading change of 0.4 radians, or about 23° to the left.",
    detail: "To try a movement on Romi, first decide whether you want it to happen once or keep repeating. Arduino calls setup() once after a reset, then runs loop() over and over. If you put a timed movement in loop(), even an explicit stop only lasts until the next pass starts the motors again. As you test, remember that a motor command sets effort, so battery voltage and tire grip can change how far Romi travels in the same amount of time.",
    prompt: "Start with equal wheel speeds, then stop the left wheel. Where does the center of the turn move when you reverse that wheel?",
    api: "motors"
  },
  electronics: {
    intro: "When you move a flashlight closer to a photoresistor, its electrical resistance changes. Romi needs a way to turn that change into a number your sketch can use. In Photovore, you’ll build the small circuit that makes this possible once for each side of the robot.",
    goal: "You’ll learn to trace the path from a change in light to a voltage and then to a number in your sketch. By the end, you should be able to predict whether a brighter light will make that number rise or fall just by looking at the wiring.",
    heading: "How does Romi measure light?",
    lab: "Once you’ve finished your Square demonstration, sketch one sensor circuit before wiring it. Mark where the power, ground and input wire belong, then compare the drawing with the actual rows on your breadboard. Ask your partner to point out where Romi will measure the voltage and predict what happens when you shade the sensor.",
    more: "Pick two upper resistance values to represent a bright room and a dim one. Try several lower resistors in the demo and record the difference between the two ADC readings for each choice. Which resistor gives you the biggest gap, and why might that matter if your readings fluctuate?",
    text: "A photoresistor changes resistance as the light changes, but Romi’s analog input measures voltage. How do we turn one into the other? Start with Ohm’s law, V = I × R, which relates the voltage across a resistor to the current flowing through it. When two resistors sit in series between 5 V and ground, the same current flows through both, so the larger resistor gets a larger share of the voltage.",
    example: "Romi measures the voltage where the resistors meet, relative to ground. With the upper resistor connected to 5 V and the lower one to ground, Vout = 5 × Rlower / (Rupper + Rlower). Two 10 kΩ resistors split the supply evenly, giving 2.5 V. On a 10-bit analog-to-digital converter with a 5 V reference, that’s about 512 counts, so a test like reading > 600 would be false.",
    detail: "In the demo, the photoresistor sits above the junction. As the light gets brighter, its resistance drops and the measured voltage rises. Swapping the two resistors reverses that trend. Before you power up your breadboard, trace the path from supply to ground and check that the input wire shares the junction row. If both legs of a resistor share a connected strip, current can bypass it.",
    prompt: "If you halve the upper resistance, will the reading double? Try it with two equal resistors first and use the voltage split to explain what you see.",
    api: "serial"
  },
  sensors: {
    intro: "A common surprise in Photovore is that Romi turns even when the flashlight is directly ahead. You might be tempted to change the steering code right away. First check whether equal amounts of light actually produce equal numbers on the two sides.",
    goal: "You’ll learn how to separate a consistent difference between sensors from random variation in their readings. We’ll use those observations to choose a threshold and see how to tell when a single cutoff won’t work reliably.",
    heading: "Why do two light sensors give different readings?",
    lab: "Put the light in front of Romi and record both channels for a few seconds without moving anything. Then move the light to the left and right by equal distances. Compare the size of those changes with the variation you saw while everything was still. If the changes are hard to distinguish, check the sensor angles before tuning the steering.",
    more: "Give each sensor its own scale by calling its darkest reading 0 and its brightest reading 1. Where would a reading halfway between those values land? Compare the two scaled readings under the same light, then consider why this approach becomes unreliable if the dark and bright readings are almost identical.",
    text: "When choosing a sensor, start with what you want to know. If you’re asking how Romi itself is moving, you might use an encoder to measure wheel rotation or an inertial measurement unit (IMU) to measure acceleration and angular velocity. We call these measurements proprioceptive. Exteroceptive sensors tell you about the surroundings, whether that’s a camera capturing a scene, an infrared sensor measuring reflected light or LiDAR measuring distance.",
    example: "Suppose you put two light sensors side by side. One gives you 490, 491 and 489, while the other gives you 540, 541 and 539. Both are precise because their readings cluster tightly, but which is more accurate? You’d need a known reference to answer that. Averaging more readings can smooth out random fluctuations while leaving a consistent offset untouched.",
    detail: "For Photovore, take several readings from each sensor in both shade and bright light. If readings in shade reach 340 and those in light start at 500, a threshold of 420 leaves room on either side. Try it in a few new locations. If the two ranges overlap, no single cutoff will classify every sample correctly, so it’s worth checking the sensor placement before spending more time on the threshold.",
    prompt: "As you increase the noise, watch which samples cross the cutoff. Can you reduce the number of bright samples mistaken for shade without introducing more mistakes in the other direction?",
    api: "serial"
  },
  feedback: {
    intro: "When you steer a bicycle around a bend, you keep looking ahead and making small adjustments. Romi has a much narrower view. Its sensors tell it where the line is underneath the robot right now, and it has to use that information to decide how sharply to turn.",
    goal: "You’ll learn to turn a position reading into a signed error and use that sign to check which way Romi should steer. By comparing runs in the simulator, you’ll see how a controller can get back to the line quickly yet still struggle to stay there.",
    heading: "How much should Romi steer to get back on the line?",
    lab: "Before tuning anything, slide the sensor array across the line with the motors off. Write down what the readings look like when the stripe is on the left, in the center and on the right. For each position, predict which wheel should go faster. This gives you a simple way to check your steering direction before the first track run.",
    more: "Find two sets of gains that give similar final errors but different paths after the bump. Compare the largest distance from the line and the time taken to stay close to it again. Which run would you trust on a narrow track, and would your choice change if another bend followed immediately?",
    text: "When you tell Romi to turn for half a second, it has no way to tell from the timer alone whether it turned far enough. That’s open-loop control. A line follower closes the loop by measuring where the stripe appears after each steering adjustment. The position you want the stripe to occupy is the setpoint. Subtract the measured position from that setpoint to get the error.",
    example: "Suppose the target is 0 and the sensor reports −3. The error is +3, so a proportional gain of 2 asks for +6 units of correction. As Romi gets closer to the line, that correction gets smaller. A bang-bang controller keeps asking for the same fixed correction until the error changes sign, which can send Romi swinging back and forth across the line.",
    detail: "The three terms in PID give you different ways to respond to a mistake. Proportional control (P) reacts to the error right now. The integral term (I) adds up past errors, which helps when Romi consistently drifts to one side. Be careful when the motors reach their limits, because the integral can keep growing. The derivative term (D) reacts to how quickly the error changes, so it can help slow a swing but may also amplify sensor noise.",
    prompt: "Start with all three gains at zero and watch what happens after the bump. As you add P and then D, how often does Romi cross the target? Try a little I and see whether it changes the final offset.",
    api: "motors"
  },
  sampling: {
    intro: "Even when Romi is sitting still, a plot of its sensor readings can look surprisingly busy. If the controller reacts to every tiny change, the robot may weave along a perfectly straight line. Averaging the readings can help, but it also changes how soon the controller notices a real turn.",
    goal: "You’ll learn to distinguish how often a sensor takes a reading from how much weight the program gives that reading. You’ll use the graphs to estimate how far Romi could travel while a filter catches up with a change.",
    heading: "How can you smooth a noisy signal without missing a turn?",
    lab: "Pick a stretch of track where Romi wobbles and record the raw and filtered signal together. Look for a point where the line starts to bend and compare when the two traces respond. Keep the motor settings fixed while you adjust one filter parameter so you can tell which change affected the run.",
    more: "Try to make a moving average and an EMA reach the halfway level at about the same time with noise turned off. Now turn the noise back on. Do they still behave alike on the flat sections? Decide which graph would give you more confidence that a small change was real.",
    text: "A robot traveling at 30 cm/s moves 1.5 cm between readings if it samples every 50 ms. That’s 20 samples per second, which sounds frequent until you picture a narrow stripe slipping under the sensor between samples. Once you’ve missed the stripe entirely, smoothing the readings won’t bring it back.",
    example: "Now suppose the sensor did catch the stripe and returned 10, 10, 10, 10 and 60. A five-sample moving average gives every reading equal weight, so the result is just 20. An exponential moving average (EMA) blends the newest reading with the previous estimate. With a previous estimate of 10 and a weight of 0.5 for the new reading, you’d get 35.",
    detail: "You can calculate the next estimate as previous + α × (reading − previous). When α is 1, the output follows the input exactly. Smaller values smooth out jitter at the cost of a slower response. The sampling rate matters too, because doubling it gives the filter twice as many opportunities to update each second. Try plotting both traces together in Serial Plotter to see how much delay that introduces.",
    prompt: "Find a setting that smooths out most of the noise. At 30 cm/s, how far would Romi travel before the filtered reading crosses 60?",
    api: "serial"
  },
  vision: {
    intro: "A line sensor tells Romi about a few spots on the floor. A camera gives you thousands of measurements at once, including many things you don’t care about. Before you can steer toward an object, you need a way to decide which parts of the picture might belong to it.",
    goal: "You’ll build a simple rule for recognizing red pixels and learn how to read the black-and-white image it produces. You’ll also see why finding the right color can still leave a robot unsure about where to go.",
    heading: "How can a camera pick out a red object?",
    lab: "During your Control practice run, watch what happens as the line passes under the sensor array. Imagine a tiny image with one row of pixels, one for each sensor. What would that row look like at a sharp bend? Compare it with a moment when the robot loses the line completely and decide which details you’d want to log.",
    more: "Design a test set for two ways of finding a red ball, one using the color rule and one trained on example images. Include a red background, a shadow and a second ball. Before looking at any results, decide how you would score a frame where the detector finds the right ball and also marks a patch of floor.",
    text: "Imagine trying to find a red ball in a camera image. Each pixel in our example stores three numbers between 0 and 255, one each for red, green and blue. Converting the image to grayscale combines them into a single brightness value. If the ball and the floor are equally bright, that conversion might discard the very clue you needed.",
    example: "One way to measure how red a pixel looks is to subtract the larger of its green and blue values from its red value. A pixel with values (200, 80, 50) scores 120, while a white highlight at (240, 240, 240) scores zero. Color every pixel above a chosen cutoff white and the rest black. You’ve just segmented the image into a binary mask. Grouping neighboring white pixels and drawing a box around each group takes you a step toward detecting individual objects.",
    detail: "If you steer toward the average horizontal position of the white pixels, what happens when two red balls enter the frame? You might aim for the empty space between them. Distance is tricky too, since a large patch might be a nearby ball or a bigger ball farther away. A second view or a known ball size can help you tell the difference.",
    prompt: "Which circle do you expect to disappear first as you raise the threshold? Try it, then think of something in the room that might fool the same rule.",
    api: "serial"
  },
  actuation: {
    intro: "So far, you’ve mostly asked Romi’s motors to keep the wheels spinning. Drawing with a pen poses a different challenge. You might need to swing the pen to a specific angle, hold it there while the robot moves and then return to exactly the same spot.",
    goal: "You’ll learn which motor characteristics matter for continuous rotation and which matter for holding a position. You’ll also be able to explain why changing the power delivered to a wheel motor and requesting a pen angle are different tasks.",
    heading: "How do you choose a motor for a robot?",
    lab: "After the Control race, sketch one stroke of your planned drawing. Mark where the pen should start and finish, then identify which parts could collide as the joint moves. Review the wiring and safe range with staff before powering the servo. Your first test should tell you whether the pen can travel freely through the intended stroke.",
    more: "Imagine a servo holding a pen against a spring. The shaft appears stationary, but the controller still has to resist the spring. How would the required torque change if the spring pulled twice as far from the pivot? Use a sketch to explain why a stationary servo can still draw current.",
    text: "Romi’s wheels need to keep turning, while the pen in Servo Lab needs to reach a particular angle and hold it. That difference matters when you choose a motor. A brushed DC motor switches current with mechanical contacts, while a brushless one uses electronics. A stepper moves in commanded increments but can miss steps under load. A hobby position servo uses a sensor and controller to check whether its geared output has reached the requested angle.",
    example: "To control a DC motor, a driver can switch the power on and off rapidly. At 25% duty, a 5 V pulse stays high for a quarter of each period, giving an ideal average voltage of 1.25 V in this model. That might be enough to spin a wheel in the air while leaving it stationary on the floor, where the motor has to overcome more resistance.",
    detail: "You’ll see a similar effect when the pen touches paper. The extra drag means the servo needs more torque, or turning effort, to complete a stroke. A hobby servo interprets pulse width as a position request, so you can’t use the DC motor model below to choose a safe angle. Check the mechanism with staff before applying power and stop if it binds.",
    prompt: "Compare the waveform at 25% and 75% duty. What stays the same, and why does increasing the load change the speed even when the waveform stays fixed?",
    api: "servo"
  },
  mechanisms: {
    intro: "Two teams can send their servos the same angle command and draw very different lines. The difference might be as simple as the distance between the pen and the pivot. This is where the shape and arrangement of the parts start to matter as much as the program.",
    goal: "You’ll learn to predict how fast two connected gears turn and how much turning effort reaches the output. We’ll use the same reasoning to explore why a mechanism that gives the pen more reach can also make it harder to move.",
    heading: "How do gears and linkages change a drawing?",
    lab: "With the power disconnected, draw the pivot and the pen tip on paper and mark the arc you expect from a small change in angle. After checking clearance, compare a short test stroke with your prediction. If the stroke comes out uneven, look for flex in the arm or a change in pen pressure before editing the sketch.",
    more: "On paper, double the distance from the pivot to the pen while keeping the angle the same. Compare the lengths of the two arcs. Now imagine the same sideways force acting at each pen tip. What would you change in the gearing if you needed the longer stroke but the motor was already close to its limit?",
    text: "Picture a small gear driving a larger one. Every tooth that passes the contact point on the small gear advances the large gear by one tooth. Because the larger gear has more teeth, it takes longer to complete a revolution. You can also see why the two gears turn in opposite directions by tracing the motion of a single pair of teeth where they meet.",
    example: "If a 12-tooth driver turns a 36-tooth output, the driver has to turn three times for every turn of the output. At 120 rpm on the input side, you get 40 rpm at the output and ideally three times the torque. Some power goes into overcoming friction, so the pen gets a little less turning effort than that ideal ratio predicts.",
    detail: "Where you attach the pen matters just as much as the gearing. A linkage constrains the path the pen can follow, and each independently controlled motion gives you a degree of freedom. Moving the pen farther from a pivot gives you a wider arc for the same angular travel, but the servo needs more torque to overcome the same sideways force at the tip.",
    prompt: "Swap the tooth counts in the demo. How would the change affect your drawing if the pen were already struggling to move across the paper?",
    api: "servo"
  },
  autonomy: {
    intro: "Imagine Romi sees an open path just ahead. Should it move forward? That sounds like an easy question until you learn it stopped a moment ago because a sensor failed. Sometimes the right action depends as much on what happened earlier as on what the robot sees now.",
    goal: "You’ll learn how to describe a behavior using a few named states and the events that connect them. By tracing a short sequence of readings, you’ll be able to spot cases where a robot might get stuck or start moving before it should.",
    heading: "How does a robot decide what to do next?",
    lab: "For Pathfinder, choose one short part of the course and act it out with a teammate. One person calls out sensor events while the other says which state the robot is in and what the motors should do. If you disagree, add the missing condition to your diagram and try the same events again.",
    more: "What if a distance reading stops arriving while the cart is moving? Add a timeout to the diagram and decide whether a single good reading should let the cart resume. Test your rule on paper with a sensor that alternates between valid and missing readings, and look for repeated starts and stops.",
    text: "Imagine a delivery cart waiting to cross a hallway. A reactive controller could start moving whenever the path looks clear, while a more deliberative system might use a map to choose a different route. What if the cart needs to remember that it stopped for an obstacle, even after the obstacle disappears? A state machine gives it that memory.",
    example: "In the demo, a clear signal lets the cart move from Waiting to Moving. An obstacle sends it to Stopped, where another clear signal has no effect until an operator requests a restart. The same reading can lead to different actions because the cart remembers how it got there.",
    detail: "When you sketch your own state machine, separate the code that reads sensors from the code that changes states and commands the motors. If the robot needs to wait, record when it entered the state and check the elapsed time on each pass through loop(). That leaves it free to notice a new obstacle while it waits. Decide ahead of time what it should do if a reading never arrives.",
    prompt: "Send an obstacle event twice, then signal that the path is clear. Why is the cart still stopped, and which events will get it moving again?",
    api: "programming"
  },
  localization: {
    intro: "Suppose you’re walking down a hallway with your eyes closed, counting steps and trying to remember each turn. You might make a reasonable guess about where you are after a few steps. After several turns, even a small mistake about which way you’re facing can put you in the wrong room.",
    goal: "You’ll learn how Romi can estimate its location from wheel motion and why that estimate can drift away from the actual path. You’ll also see how a misplaced observation can affect a map and how recognizing a familiar landmark can help.",
    heading: "Why does a robot lose track of where it is?",
    lab: "Mark a starting line and a target on the floor. Before each run, record which way Romi faces as well as where it starts. At the end, compare its actual location and heading with your prediction. A run that finishes close to the target but facing the wrong way can still cause trouble on the next leg.",
    more: "Imagine Romi passes the same doorway twice but places it in two different spots on its map. What evidence would convince you that both observations came from the same doorway? Think about how a second feature, such as a nearby corner, could help you correct the route without confusing two similar doors.",
    text: "If you know where Romi started and how far each wheel has traveled, you can estimate its pose, which combines position and orientation. This is called wheel odometry. Equal wheel distances suggest straight travel, while a difference suggests a turn. Each estimate becomes the starting point for the next one, so even a small error can follow you down the hallway.",
    example: "After a meter of travel, a heading error of just 5° puts the estimated position about 9 cm off to the side. One possible cause is a wheel slipping while the encoder keeps counting. Repeating the same route on different surfaces can help you distinguish occasional slip from a consistent error in the wheel size you used for the calculation.",
    detail: "Those errors also affect the map Romi builds. Imagine laying a grid over the floor. A range sensor gives you evidence that the cells along its beam are clear up to an obstacle, while the space behind it remains unknown. If Romi has the wrong pose, it marks the wrong cells. Simultaneous localization and mapping (SLAM) estimates the map and the robot’s path together, giving a planner a way to look for routes with enough clearance.",
    prompt: "Start with zero bias, then introduce a small heading error. As you increase the distance, where do the paths separate most, and what landmark could help you correct the estimate?",
    api: "reference"
  },
  integration: {
    intro: "By now, Pathfinder may involve several pieces that all passed their own tests. Put them together and Romi might still take the wrong turn. The hardest part of debugging a full robot is often deciding where to look first, especially when the mistake happens faster than you can follow by eye.",
    goal: "You’ll learn to turn an occasional failure into a repeatable test and use the order of events to narrow down its cause. You’ll also practice checking whether a promising fix still works when the starting conditions change.",
    heading: "How do you find the cause of a wrong turn?",
    lab: "Choose one failure you can show a classmate. Have them watch the robot while you collect a short log, then compare what they saw with the order of events in the data. Agree on one change to try and decide what result would count as an improvement before you run the test again.",
    more: "Pick a starting position where the robot succeeds and another where it struggles. Alternate between them for several runs, keeping the course and lighting as consistent as possible. Compare the results with a series where you try all the easy runs first. Could battery drain have influenced your conclusion?",
    text: "If Romi turns too early, try to reproduce the turn before changing the code. Mark the starting position and heading, note the surface and lighting, and describe where you expected the turn to happen. A turn that happens at exactly the same spot every time gives you different clues from one that happens only occasionally.",
    example: "Around the turn, log the time, raw sensor reading, active state and motor command together. Which one changes first? If the reading jumps, look at the sensor and what it’s pointing toward. A state change with a steady reading is a reason to inspect the transition logic. If the motor command stays steady while the motion changes, check for mechanical or power issues.",
    detail: "Once the components work separately, try them in pairs. A sensor that works perfectly on a stationary robot may give erratic readings when a motor shakes its mount. Keep a copy of the last working version so you can compare results. After each change, repeat both the failing test and one that used to pass, recording how many runs succeeded.",
    prompt: "Suppose Romi fails only near a window. How could you vary the lighting without moving the starting position, and what result would make you look for another explanation?",
    api: "diagnostics"
  },
  future: {
    intro: "Think back to the first time you asked Romi to drive forward. You chose the command and decided when the motion should end. By Pathfinder, the robot could make some of those decisions using its own measurements. Now consider what changes when another person depends on the outcome.",
    goal: "You’ll use the sensing and control ideas from the course to compare robots that work in very different settings. For each one, you’ll practice identifying what could go wrong, who would notice and when a person should be able to intervene.",
    heading: "Which decisions should a robot make on its own?",
    lab: "As you prepare your final demonstration, choose one decision that Romi makes during a run. Show your audience what the robot senses at that moment and explain how the reading affects its next move. If you have time, describe a condition that made the decision less reliable and how you discovered it.",
    more: "Choose a robot you’d like to build next and write a short test scenario from the perspective of someone who would use it. Describe a successful run, a believable mistake and how the person could recover. What would you want to measure before trusting the robot with that task?",
    text: "A factory arm behind a barrier and an assistive arm beside a person might both pick up a cup. In the factory, you can choose identical cups and put each one in the same place. At someone’s kitchen table, the arm has to cope with different cups, unexpected contact and a person who might change their mind halfway through the movement.",
    example: "How much control should the robot have? In a medical setting, a clinician might guide a movement while software limits how far an instrument can travel. A rover on another planet might have to avoid an obstacle long before a human operator could reply. In each case, the consequences of waiting help determine which decisions the machine needs to make on its own.",
    detail: "Learning from examples can help a robot recognize objects in many settings, but it can still encounter something unfamiliar. When you look at a project at CMU’s Robotics Club, ask how the team would know the robot was struggling, what would make it stop and how a person could take over.",
    prompt: "Imagine moving one of your lab robots into a crowded hallway. Which assumption would fail first, and how would you test it before letting the robot move?",
    api: "help"
  }
};

const labs = {
  Square: {
    goal: "Get Romi to drive a square and see how small changes in wheel speed or timing affect where it ends up.",
    kit: "You’ll need Romi, a USB data cable and charged batteries. Find a clear patch of floor and mark where Romi starts and which way it faces.",
    steps: [
      "With the wheels off the ground, check your board selection and upload the blink test to make sure you can run a sketch.",
      "Try driving straight and making a single turn separately, keeping track of the motor commands and timing that worked for each.",
      "Put the movements together and compare Romi’s final position and heading with the marks you made at the start."
    ],
    check: "Show us a full square and point out where Romi starts to drift away from the path you expected.",
    fix: "If Romi curves on a straight stretch, check whether one wheel is rubbing before you adjust the timing of the turns.",
    stretch: "Try using encoder readings to decide when a side is complete. How close do you get to the starting mark compared with the timed run?",
    api: "motors"
  },
  Photovore: {
    goal: "Teach Romi to steer toward a light by comparing what its two sensors see.",
    kit: "Gather a breadboard, two photoresistors, fixed resistors and jumper wires for Romi’s sensor circuit. You’ll also need a light source you can move from side to side.",
    steps: [
      "With the power off, trace each voltage divider and ask a staff member to check that both circuits share a ground.",
      "Record the range of readings you get in shade and in bright light for each sensor. Cover one at a time to confirm which readings come from the left.",
      "Move the light to either side of Romi and watch how it steers. Once it responds consistently, try starting farther away."
    ],
    check: "Start Romi at the assigned spot and show how it approaches the light. As it turns, explain how the two readings influence its steering.",
    fix: "If shading one sensor changes both readings, check whether the two junctions share a breadboard row or whether your hand is casting a wider shadow than you expected.",
    stretch: "Can you get Romi to follow the same light when the room gets brighter?",
    api: "serial"
  },
  Control: {
    goal: "Use feedback from a row of sensors to keep Romi on the line as it follows the track.",
    kit: "You’ll need Romi, a reflectance sensor array and access to the track. Before you start, check that your QTRSensors library matches the version in the Arduino guide.",
    steps: [
      "Ask a staff member to check the alignment of the array, then move it across the track so every sensor gets a reading over both the line and the background.",
      "Start slowly on a straight section where you can see whether Romi steers back toward the line when it drifts.",
      "Change one gain per run so you can tell which adjustment made a difference. Along with your lap time, note where Romi weaves or misses a turn."
    ],
    check: "Show that Romi can follow the line consistently on the race course and explain which observations led you to choose your final settings.",
    fix: "If Romi steers farther away from the line, check the order of the sensors and which direction a positive error makes it turn.",
    stretch: "How much can you improve your lap time while still keeping Romi on the line?",
    api: "install"
  },
  Servo: {
    goal: "Design a drawing by figuring out how the motion of a servo translates into a pen stroke.",
    kit: "Set out Romi, the course servo and the approved linkage, along with a pen and some paper for test strokes.",
    steps: [
      "Before powering the servo, ask a staff member to check your wiring and confirm how far the joint can safely move.",
      "Keep the power off while you fit the mechanism and check that the pen and linkage have room to move throughout the approved range.",
      "Start with a short stroke so you can compare the mark on the paper with the path you had in mind. Adjust the mechanism before trying the full drawing."
    ],
    check: "Pick a feature of your artwork and show us how the movement of the joint produced it.",
    fix: "If the mechanism binds, stop and disconnect power before checking pen pressure and clearance with a staff member.",
    stretch: "Try combining repeated strokes into a pattern that would be difficult to draw in a single pass.",
    api: "servo"
  },
  Pathfinder: {
    goal: "Bring sensing, decision-making and motion together so Romi can navigate an obstacle course on its own.",
    kit: "You’ll need Romi, the course distance sensor and the approved scanning assembly. Mark out a clear area where you can test one behavior at a time.",
    steps: [
      "Draw the states Romi will move through and label each transition with the event that triggers it. Include a way to stop safely if a reading never arrives.",
      "Check which way the sensor points for each reading, then try each behavior on its own in the test area.",
      "Once the behaviors work together, run the course from a few different starting positions and angles to see how well Romi adapts."
    ],
    check: "Let Romi navigate the course on its own, then use a sensor reading from the run to explain why it switched from one behavior to another.",
    fix: "If Romi takes a wrong turn, compare the logs just before and after it happened. Which changed first, the sensor reading, the active state or the motor command?",
    stretch: "Compare the route you observed with the one you’d reconstruct from the wheel encoders. Where do they start to diverge?",
    api: "programming"
  }
};

// Standalone experiments give students a starting point even without the reading.
const demoGuides = {
  drive: {
    summary: "Set the speed of each wheel and watch Romi trace a path. Try making a wide turn, then see if you can get the robot to spin in place without moving its center.",
    intro: "Romi steers by changing the speeds of its two wheels. The blue line traces the point halfway between them, and the red arrow shows which way the robot faces. It starts at the yellow dot facing right, with the wheels 15 cm apart in this model.",
    tryIt: "Set both wheels to 10 cm/s and press Play. Keep the right wheel at 10 while you lower the left to 5, then 0, then −10. Step through the last run slowly and watch the heading even if the position stays the same.",
    explain: "The average wheel speed determines how fast the midpoint moves, while the difference determines how quickly Romi turns. Positive headings turn counterclockwise from the right. The scale stays fixed as you change speeds. Use the 50 cm bar to compare how far Romi travels on each run."
  },
  divider: {
    summary: "Change the resistance of a light sensor to simulate a brighter or dimmer room. Follow the change from the voltage at the wire to the number your Arduino sketch reads.",
    intro: "Romi reads light by measuring a voltage. Here a light-sensitive resistor connects the measurement point to 5 V, and a fixed resistor connects it to ground. The blue wire carries the voltage at their junction to the analog-to-digital converter (ADC).",
    tryIt: "Start with both resistors at 10 kΩ. Move the upper resistance down to 5 kΩ to model brighter light, then up to 20 kΩ for a dimmer room. Which setting pushes the reading above 600 counts?",
    explain: "The lower resistor’s share of the total resistance determines its share of the supply voltage. Equal resistances put the junction at 2.5 V, about halfway through the 10-bit range. Try doubling both resistances together to see why their ratio matters."
  },
  calibration: {
    summary: "Choose a cutoff that separates sensor readings taken in shade from those taken in bright light. As you add noise, watch which readings cross the cutoff and how many the robot gets wrong.",
    intro: "Each dot represents one sensor reading, with values rising from 0 to 1023 counts. We know the first 30 came from shade and the last 30 from bright light. The challenge is to distinguish the two groups using only their heights.",
    tryIt: "Slide the red line until it separates the groups, then gradually increase the noise. See how few mistakes you can make at ±250 counts. The noise pattern stays fixed while you move the threshold, so you can compare decisions on the same samples.",
    explain: "A blue dot above the line counts as a false light reading. A yellow dot on or below it counts as missed light. When the ranges overlap, moving the threshold trades one kind of mistake for the other. Which error would be more disruptive to a robot seeking a lamp?"
  },
  pid: {
    summary: "A bump knocks a simulated robot off its line. Adjust the proportional, integral and derivative gains to see how quickly it recovers and whether it swings past the line before settling.",
    intro: "A line follower tries to keep the stripe centered at zero. The blue trace shows lateral position in centimeters and the yellow trace shows the correction error, calculated as target minus position. At two seconds a bump knocks the robot 4 cm sideways.",
    tryIt: "Set P to 2 and I and D to zero. The blue position should match the red reference run. Increase P, then try adding D while watching how many times the robot crosses the center. Finally add a little I and compare the final errors.",
    explain: "Every run includes the same drag and steady sideways drift. P responds to the current error, D resists rapid changes and I accumulates persistent errors. A small final error can hide large swings earlier in the run, so compare the whole trace before choosing a setting."
  },
  filters: {
    summary: "Compare two ways to smooth a noisy sensor signal. Change how often you sample and how much you average, then measure how long each filter takes to register a sudden change.",
    intro: "At two seconds the underlying sensor signal jumps from 30 to 90 counts. The blue trace shows what a noisy sensor reports. The other traces show two ways of smoothing the readings, an exponential moving average (EMA) and a sliding mean.",
    tryIt: "Turn noise down to zero and set the window to five samples. Lower α from 1 to 0.2, then double the sampling rate without changing either filter. Compare how long each trace takes to cross 60 counts. Add noise back and look at the flat parts of the signal.",
    explain: "Lag here is the time from the step to the first sample at or above the halfway level. Noise can push one sample over that level early. A smoother line can be easier to interpret while still costing the robot valuable time before a turn."
  },
  segmentation: {
    summary: "How red does a pixel have to be to count as part of a target? Adjust the cutoff and compare the original image with a black-and-white mask that shows which pixels passed the test.",
    intro: "The image on the left is a built-in sample with two reddish circles and a white highlight. The mask on the right shows which pixels pass a simple color test. You can try the experiment without a camera.",
    tryIt: "Lower the threshold to zero, then raise it slowly. Notice which circle disappears first and whether the white highlight ever appears in the mask. Try to isolate just the brighter red circle.",
    explain: "For each pixel, subtract the larger of its green and blue values from red. Only scores above the threshold turn white in the mask. A bright white pixel scores near zero because all three channels are similar. The percentage measures selected area, so it cannot tell you how many objects you found."
  },
  pwm: {
    summary: "Watch a motor driver switch power on and off, then adjust how long it stays on during each cycle. Add a load to see why the same signal can produce different motor speeds.",
    intro: "A motor driver can change how much power reaches a DC motor by switching the supply on and off. The blue line shows three periods of a 5 V signal. Duty cycle tells you what fraction of each period the switch stays on.",
    tryIt: "Set the load to zero and compare 25% duty with 75%. Then hold duty steady and increase load until the speed reaches zero. Watch what happens to the waveform as you change the load.",
    explain: "Average voltage equals 5 V times the duty fraction. For illustration, the speed estimate subtracts the load percentage from the duty percentage and stops at zero. Actual speed depends on the motor and drivetrain. A hobby servo uses a different signal to request a position."
  },
  gears: {
    summary: "Choose the number of teeth on two gears and compare how fast they turn. Swap their sizes to see how much turning force you gain or lose as the output speed changes.",
    intro: "The blue gear drives the yellow gear at a fixed input speed of 120 rpm. Each tooth on the driver pushes one tooth on the output, so a larger output gear needs more input turns to complete a revolution.",
    tryIt: "Compare a 12-tooth driver and a 36-tooth output with the reverse arrangement. Then set both gears to 24 teeth. In each case, predict how many turns the output makes during one turn of the driver.",
    explain: "The displayed ratio divides output teeth by driver teeth. A ratio of 3 to 1 gives one third of the speed and ideally three times the torque, with the gears turning in opposite directions. Real gears lose some energy to friction."
  },
  states: {
    summary: "Guide a delivery cart through a crossing by sending it signals about obstacles and when to restart. Try the same signal in different states to see how the cart’s history affects its next move.",
    intro: "This delivery cart remembers whether it is waiting to go, moving or stopped after an obstacle. The highlighted box shows the current state. Each button sends one event, and the transition below records the previous state, the event and the result.",
    tryIt: "Send Clear, then Obstacle, then Clear again. Why did the same signal have a different effect the second time? Now send Restart and check whether the cart starts moving immediately.",
    explain: "After an obstacle, the cart needs an explicit restart to return to Waiting and another clear signal to move. This separates an operator’s acknowledgment from the sensor’s report that the way is clear. An event that has no effect leaves the state unchanged."
  },
  odometry: {
    summary: "Compare a robot’s actual path with the route it estimates from its wheels. Introduce a small steering measurement error and see how far apart the two paths end up as the robot travels farther.",
    intro: "The robot travels straight along the yellow line, but its wheel measurements make it think it’s turning. The blue path shows where it believes it went. Heading bias adds a small angle for every meter traveled, even if the wheels keep moving straight.",
    tryIt: "Start at zero bias so both paths coincide. Set the bias to 5° per meter, then increase the distance from 2 to 8 meters. Reverse the sign of the bias and compare the two error readings.",
    explain: "Position error is the straight-line distance between the endpoints. Heading error is the difference in orientation, with positive angles turning counterclockwise. Reversing the bias mirrors the curve, so the angle changes sign while the distance stays the same. The view fits both paths using the same scale in each direction."
  }
};
