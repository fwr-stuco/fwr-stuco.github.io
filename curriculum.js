// Readings are keyed by topic so they can be reused across semesters.
const readings = {
  intro: {
    goal: "Trace a decision through a robot and identify what it can actually observe.",
    heading: "What changes when you cover a sensor?",
    text: "Imagine Romi following a flashlight across the floor. If you cover the left light sensor, Romi might turn even though you haven’t moved the flashlight. To understand why, follow the signal from the light hitting the robot to the wheels turning beneath it.",
    example: "Each photoresistor responds to the light that reaches it, and a circuit turns that response into a voltage. The microcontroller samples both voltages so the controller can compare the readings and decide how fast to drive each wheel. As Romi turns, the light hits the sensors from a different angle. That changes the next pair of readings, bringing us back to the start of the loop.",
    detail: "When you’re trying to figure out why Romi made a particular move, it helps to ask what you can observe at each step. For example, you could have an LED light up when Romi detects a button press, even with the motors off. An encoder can tell you whether a wheel turned, but if the wheel slips on a smooth floor, Romi might barely move. On the tour, see if you can spot an input, an output and something you’d need an extra sensor to measure.",
    prompt: "Suppose one lamp turns on at a preset time each evening and another uses a light sensor. If a storm darkens the sky at noon, how could you tell which lamp is which?",
    more: "Draw the loop for an elevator. Which measurements tell it where it is, and which indicate where a passenger wants to go?",
    api: "start"
  },
  motion: {
    goal: "Predict the path of a two-wheel robot and relate that path to the structure of a sketch.",
    heading: "Two wheels, one moving midpoint",
    text: "Think of a pencil attached halfway between Romi’s wheels. What shape would it draw as the wheels turn? The pencil moves forward at the average of the two wheel speeds, while the difference between them determines how quickly Romi turns. The faster wheel travels around the outside of a curve. If the wheels spin equally fast in opposite directions, Romi pivots around the pencil.",
    example: "Suppose the left wheel travels at 6 cm/s and the right at 12 cm/s. In one second, the pencil traces a 9 cm arc while the right wheel travels 6 cm farther than the left. If the wheels are 15 cm apart, dividing that difference by the spacing gives a heading change of 0.4 radians, or about 23° to the left.",
    detail: "To try a movement on Romi, first decide whether you want it to happen once or keep repeating. Arduino calls setup() once after a reset, then runs loop() over and over. If you put a timed movement in loop(), even an explicit stop only lasts until the next pass starts the motors again. As you test, remember that a motor command sets effort, so battery voltage and tire grip can change how far Romi travels in the same amount of time.",
    prompt: "Start with equal wheel speeds, then stop the left wheel. Where does the center of the turn move when you reverse that wheel?",
    more: "Compare two robots given identical timed commands. Decide what extra measurement could correct a drift that grows on every run.",
    api: "motors"
  },
  electronics: {
    goal: "Calculate a divider voltage and predict which way a light reading will change.",
    heading: "How resistance becomes a number",
    text: "A photoresistor changes resistance as the light changes, but Romi’s analog input measures voltage. How do we turn one into the other? Start with Ohm’s law, V = I × R, which relates the voltage across a resistor to the current flowing through it. When two resistors sit in series between 5 V and ground, the same current flows through both, so the larger resistor gets a larger share of the voltage.",
    example: "Romi measures the voltage where the resistors meet, relative to ground. With the upper resistor connected to 5 V and the lower one to ground, Vout = 5 × Rlower / (Rupper + Rlower). Two 10 kΩ resistors split the supply evenly, giving 2.5 V. On a 10-bit analog-to-digital converter with a 5 V reference, that’s about 512 counts, so a test like reading > 600 would be false.",
    detail: "In the demo, the photoresistor sits above the junction. As the light gets brighter, its resistance drops and the measured voltage rises. Swapping the two resistors reverses that trend. Before you power up your breadboard, trace the path from supply to ground and check that the input wire shares the junction row. If both legs of a resistor share a connected strip, current can bypass it.",
    prompt: "If you halve the upper resistance, will the reading double? Try it with two equal resistors first and use the voltage split to explain what you see.",
    more: "Try a very large lower resistor. How much of the available ADC range can you use in bright light?",
    api: "serial"
  },
  sensors: {
    goal: "Distinguish bias from noise and choose a threshold using repeated measurements.",
    heading: "Two sensors can disagree in the same light",
    text: "When choosing a sensor, start with what you want to know. If you’re asking how Romi itself is moving, you might use an encoder to measure wheel rotation or an inertial measurement unit (IMU) to measure acceleration and angular velocity. We call these measurements proprioceptive. Exteroceptive sensors tell you about the surroundings, whether that’s a camera capturing a scene, an infrared sensor measuring reflected light or LiDAR measuring distance.",
    example: "Suppose you put two light sensors side by side. One gives you 490, 491 and 489, while the other gives you 540, 541 and 539. Both are precise because their readings cluster tightly, but which is more accurate? You’d need a known reference to answer that. Averaging more readings can smooth out random fluctuations while leaving a consistent offset untouched.",
    detail: "For Photovore, take several readings from each sensor in both shade and bright light. If readings in shade reach 340 and those in light start at 500, a threshold of 420 leaves room on either side. Try it in a few new locations. If the two ranges overlap, no single cutoff will classify every sample correctly, so it’s worth checking the sensor placement before spending more time on the threshold.",
    prompt: "As you increase the noise, watch which samples cross the cutoff. Can you reduce the number of bright samples mistaken for shade without introducing more mistakes in the other direction?",
    more: "Normalize each sensor using its own dark and bright readings. What goes wrong if those two readings are equal?",
    api: "serial"
  },
  feedback: {
    goal: "Read a signed error trace and explain how each controller term changes the response.",
    heading: "How much correction is enough?",
    text: "When you tell Romi to turn for half a second, it has no way to tell from the timer alone whether it turned far enough. That’s open-loop control. A line follower closes the loop by measuring where the stripe appears after each steering adjustment. The position you want the stripe to occupy is the setpoint. Subtract the measured position from that setpoint to get the error.",
    example: "Suppose the target is 0 and the sensor reports −3. The error is +3, so a proportional gain of 2 asks for +6 units of correction. As Romi gets closer to the line, that correction gets smaller. A bang-bang controller keeps asking for the same fixed correction until the error changes sign, which can send Romi swinging back and forth across the line.",
    detail: "The three terms in PID give you different ways to respond to a mistake. Proportional control (P) reacts to the error right now. The integral term (I) adds up past errors, which helps when Romi consistently drifts to one side. Be careful when the motors reach their limits, because the integral can keep growing. The derivative term (D) reacts to how quickly the error changes, so it can help slow a swing but may also amplify sensor noise.",
    prompt: "Start with all three gains at zero and watch what happens after the bump. As you add P and then D, how often does Romi cross the target? Try a little I and see whether it changes the final offset.",
    more: "Compare the largest deviation with the time it takes to settle. Which matters more on a narrow track?",
    api: "motors"
  },
  sampling: {
    goal: "Choose a sampling rate and compare smoothing against response time.",
    heading: "The cost of a steadier trace",
    text: "A robot traveling at 30 cm/s moves 1.5 cm between readings if it samples every 50 ms. That’s 20 samples per second, which sounds frequent until you picture a narrow stripe slipping under the sensor between samples. Once you’ve missed the stripe entirely, smoothing the readings won’t bring it back.",
    example: "Now suppose the sensor did catch the stripe and returned 10, 10, 10, 10 and 60. A five-sample moving average gives every reading equal weight, so the result is just 20. An exponential moving average (EMA) blends the newest reading with the previous estimate. With a previous estimate of 10 and a weight of 0.5 for the new reading, you’d get 35.",
    detail: "You can calculate the next estimate as previous + α × (reading − previous). When α is 1, the output follows the input exactly. Smaller values smooth out jitter at the cost of a slower response. The sampling rate matters too, because doubling it gives the filter twice as many opportunities to update each second. Try plotting both traces together in Serial Plotter to see how much delay that introduces.",
    prompt: "Find a setting that smooths out most of the noise. At 30 cm/s, how far would Romi travel before the filtered reading crosses 60?",
    more: "Try a one-sample moving average. Explain why the trace lies on top of the raw measurements.",
    api: "serial"
  },
  vision: {
    goal: "Turn a color image into a mask and explain when that mask can mislead a robot.",
    heading: "From pixels to a target",
    text: "Imagine trying to find a red ball in a camera image. Each pixel in our example stores three numbers between 0 and 255, one each for red, green and blue. Converting the image to grayscale combines them into a single brightness value. If the ball and the floor are equally bright, that conversion might discard the very clue you needed.",
    example: "One way to measure how red a pixel looks is to subtract the larger of its green and blue values from its red value. A pixel with values (200, 80, 50) scores 120, while a white highlight at (240, 240, 240) scores zero. Color every pixel above a chosen cutoff white and the rest black. You’ve just segmented the image into a binary mask. Grouping neighboring white pixels and drawing a box around each group takes you a step toward detecting individual objects.",
    detail: "If you steer toward the average horizontal position of the white pixels, what happens when two red balls enter the frame? You might aim for the empty space between them. Distance is tricky too, since a large patch might be a nearby ball or a bigger ball farther away. A second view or a known ball size can help you tell the difference.",
    prompt: "Which circle do you expect to disappear first as you raise the threshold? Try it, then think of something in the room that might fool the same rule.",
    more: "Compare a rule you can write in one line with a detector learned from examples. List scenes that would test both fairly.",
    api: "serial"
  },
  actuation: {
    goal: "Choose a motor for a task and distinguish drive duty cycle from servo position commands.",
    heading: "A motor has to move a load",
    text: "Romi’s wheels need to keep turning, while the pen in Servo Lab needs to reach a particular angle and hold it. That difference matters when you choose a motor. A brushed DC motor switches current with mechanical contacts, while a brushless one uses electronics. A stepper moves in commanded increments but can miss steps under load. A hobby position servo uses a sensor and controller to check whether its geared output has reached the requested angle.",
    example: "To control a DC motor, a driver can switch the power on and off rapidly. At 25% duty, a 5 V pulse stays high for a quarter of each period, giving an ideal average voltage of 1.25 V in this model. That might be enough to spin a wheel in the air while leaving it stationary on the floor, where the motor has to overcome more resistance.",
    detail: "You’ll see a similar effect when the pen touches paper. The extra drag means the servo needs more torque, or turning effort, to complete a stroke. A hobby servo interprets pulse width as a position request, so you can’t use the DC motor model below to choose a safe angle. Check the mechanism with staff before applying power and stop if it binds.",
    prompt: "Compare the waveform at 25% and 75% duty. What stays the same, and why does increasing the load change the speed even when the waveform stays fixed?",
    more: "Why might a position servo draw current while its output shaft is stationary?",
    api: "servo"
  },
  mechanisms: {
    goal: "Use tooth counts to predict speed, direction and torque at a mechanism’s output.",
    heading: "Trade speed for turning effort",
    text: "Picture a small gear driving a larger one. Every tooth that passes the contact point on the small gear advances the large gear by one tooth. Because the larger gear has more teeth, it takes longer to complete a revolution. You can also see why the two gears turn in opposite directions by tracing the motion of a single pair of teeth where they meet.",
    example: "If a 12-tooth driver turns a 36-tooth output, the driver has to turn three times for every turn of the output. At 120 rpm on the input side, you get 40 rpm at the output and ideally three times the torque. Some power goes into overcoming friction, so the pen gets a little less turning effort than that ideal ratio predicts.",
    detail: "Where you attach the pen matters just as much as the gearing. A linkage constrains the path the pen can follow, and each independently controlled motion gives you a degree of freedom. Moving the pen farther from a pivot gives you a wider arc for the same angular travel, but the servo needs more torque to overcome the same sideways force at the tip.",
    prompt: "Swap the tooth counts in the demo. How would the change affect your drawing if the pen were already struggling to move across the paper?",
    more: "How would mounting the pen farther from the pivot change the length of the stroke for the same servo movement?",
    api: "servo"
  },
  autonomy: {
    goal: "Describe a behavior as states, events and transitions that stay responsive to sensors.",
    heading: "What should the robot remember?",
    text: "Imagine a delivery cart waiting to cross a hallway. A reactive controller could start moving whenever the path looks clear, while a more deliberative system might use a map to choose a different route. What if the cart needs to remember that it stopped for an obstacle, even after the obstacle disappears? A state machine gives it that memory.",
    example: "In the demo, a clear signal lets the cart move from Waiting to Moving. An obstacle sends it to Stopped, where another clear signal has no effect until an operator requests a restart. The same reading can lead to different actions because the cart remembers how it got there.",
    detail: "When you sketch your own state machine, separate the code that reads sensors from the code that changes states and commands the motors. If the robot needs to wait, record when it entered the state and check the elapsed time on each pass through loop(). That leaves it free to notice a new obstacle while it waits. Decide ahead of time what it should do if a reading never arrives.",
    prompt: "Send an obstacle event twice, then signal that the path is clear. Why is the cart still stopped, and which events will get it moving again?",
    more: "If the sensor stops responding, how should the cart recover once readings start coming in again? Sketch the transitions you’d need.",
    api: "programming"
  },
  localization: {
    goal: "Track a robot’s pose and distinguish a map observation from an estimate of position.",
    heading: "A small heading error travels with you",
    text: "If you know where Romi started and how far each wheel has traveled, you can estimate its pose, which combines position and orientation. This is called wheel odometry. Equal wheel distances suggest straight travel, while a difference suggests a turn. Each estimate becomes the starting point for the next one, so even a small error can follow you down the hallway.",
    example: "After a meter of travel, a heading error of just 5° puts the estimated position about 9 cm off to the side. One possible cause is a wheel slipping while the encoder keeps counting. Repeating the same route on different surfaces can help you distinguish occasional slip from a consistent error in the wheel size you used for the calculation.",
    detail: "Those errors also affect the map Romi builds. Imagine laying a grid over the floor. A range sensor gives you evidence that the cells along its beam are clear up to an obstacle, while the space behind it remains unknown. If Romi has the wrong pose, it marks the wrong cells. Simultaneous localization and mapping (SLAM) estimates the map and the robot’s path together, giving a planner a way to look for routes with enough clearance.",
    prompt: "Start with zero bias, then introduce a small heading error. As you increase the distance, where do the paths separate most, and what landmark could help you correct the estimate?",
    more: "Explain why observing the same doorway twice could improve a map.",
    api: "reference"
  },
  integration: {
    goal: "Isolate a failure with a repeatable experiment and a useful observation.",
    heading: "The robot turns too early. Where do you look?",
    text: "If Romi turns too early, try to reproduce the turn before changing the code. Mark the starting position and heading, note the surface and lighting, and describe where you expected the turn to happen. A turn that happens at exactly the same spot every time gives you different clues from one that happens only occasionally.",
    example: "Around the turn, log the time, raw sensor reading, active state and motor command together. Which one changes first? If the reading jumps, look at the sensor and what it’s pointing toward. A state change with a steady reading is a reason to inspect the transition logic. If the motor command stays steady while the motion changes, check for mechanical or power issues.",
    detail: "Once the components work separately, try them in pairs. A sensor that works perfectly on a stationary robot may give erratic readings when a motor shakes its mount. Keep a copy of the last working version so you can compare results. After each change, repeat both the failing test and one that used to pass, recording how many runs succeeded.",
    prompt: "Suppose Romi fails only near a window. How could you vary the lighting without moving the starting position, and what result would make you look for another explanation?",
    more: "Compare failure rates for two starting poses. What other variable would you hold fixed?",
    api: "diagnostics"
  },
  future: {
    goal: "Evaluate a robot by its environment, its users and the consequences of a mistake.",
    heading: "Where does autonomy help?",
    text: "A factory arm behind a barrier and an assistive arm beside a person might both pick up a cup. In the factory, you can choose identical cups and put each one in the same place. At someone’s kitchen table, the arm has to cope with different cups, unexpected contact and a person who might change their mind halfway through the movement.",
    example: "How much control should the robot have? In a medical setting, a clinician might guide a movement while software limits how far an instrument can travel. A rover on another planet might have to avoid an obstacle long before a human operator could reply. In each case, the consequences of waiting help determine which decisions the machine needs to make on its own.",
    detail: "Learning from examples can help a robot recognize objects in many settings, but it can still encounter something unfamiliar. When you look at a project at CMU’s Robotics Club, ask how the team would know the robot was struggling, what would make it stop and how a person could take over.",
    prompt: "Imagine moving one of your lab robots into a crowded hallway. Which assumption would fail first, and how would you test it before letting the robot move?",
    more: "Write a demonstration report that includes a failure, a recovery and one limitation that remains.",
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
