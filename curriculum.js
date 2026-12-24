// Readings are keyed by topic so they can be reused across semesters.
const readings = {
  intro: {
    goal: "Trace a decision through a robot and identify what it can actually observe.",
    heading: "What changes when you cover a sensor?",
    text: "Imagine a small cart that follows a flashlight. Cover its left sensor and the cart turns, even though the light never moved. The robot acts on its measurements. The distinction between the world and what the robot can measure explains a surprising number of failures.",
    example: "Follow one trip around the loop. Light falls on two photoresistors. A circuit turns each response into a voltage. The microcontroller samples both voltages and compares the numbers. A controller chooses two wheel commands. As the chassis turns, the light reaches the sensors from a different angle. The next pair of readings closes the loop.",
    detail: "A Romi has several places to look for evidence. A button provides a deliberate input. An LED makes a decision visible without moving anything. Encoders measure wheel rotation, but a spinning wheel on a slippery floor can report motion even while the chassis stays put. On the lab tour, point out one input, one output and one thing the robot cannot measure directly.",
    prompt: "A timer turns a lamp on at sunset. A second lamp uses a light sensor. Predict how each behaves during a midday storm. What observation would distinguish the two designs?",
    more: "Draw the loop for an elevator. Which measurements tell it where it is, and which indicate where a passenger wants to go?",
    api: "start"
  },
  motion: {
    goal: "Predict the path of a two-wheel robot and relate that path to the structure of a sketch.",
    heading: "Two wheels, one moving midpoint",
    text: "Watch the point halfway between the wheels. Its forward speed is the average of the two wheel speeds. A difference between the speeds rotates the chassis. The faster wheel follows the outside of the turn. Equal and opposite wheel speeds leave the midpoint in place while the robot pivots.",
    example: "Suppose the left wheel moves at 6 cm/s and the right at 12 cm/s. In one second the midpoint travels 9 cm along an arc. The right wheel covers 6 cm more than the left. Divide that difference by a 15 cm wheel spacing to get a heading change of 0.4 radians, about 23° to the left. This is an illustrative spacing.",
    detail: "Arduino runs setup() once and calls loop() repeatedly. A variable stores a value, a function groups an action, and a delay holds up the next instruction. A timed command inside loop() will repeat unless the program remembers that it finished. First test a single movement and an explicit stop. A motor command sets effort. Battery voltage, tire grip and load affect the resulting speed.",
    prompt: "Try equal speeds, then stop the left wheel. Where is the center of the turn? Reverse just that wheel and explain what happens to the midpoint.",
    more: "Compare two robots given identical timed commands. Decide what extra measurement could correct a drift that grows on every run.",
    api: "motors"
  },
  electronics: {
    goal: "Calculate a divider voltage and predict which way a light reading will change.",
    heading: "How resistance becomes a number",
    text: "Voltage measures potential difference between two points. Current is the flow of charge. Resistance relates them through V = I × R. Put two resistors in series between 5 V and ground and the same current flows through both. A larger resistor takes a larger share of the total voltage.",
    example: "Connect the upper resistor to 5 V, the lower one to ground and measure at their junction. Vout = 5 × Rlower / (Rupper + Rlower). Two 10 kΩ resistors give 2.5 V. With a 5 V reference, a 10-bit analog-to-digital converter reports about 512 counts. A condition such as reading > 600 would be false.",
    detail: "In this example light lowers the upper photoresistor’s resistance, so the measured voltage rises. Swap the two components and the trend reverses. With power disconnected, trace the breadboard connections from supply to junction to ground. The input wire needs to share the junction row. Check that the resistor legs are on separate connected strips.",
    prompt: "Halve the upper resistance. Predict whether the reading doubles, then check the number. Explain why the output cannot exceed the supply.",
    more: "Try a very large lower resistor. How much of the available ADC range can you use in bright light?",
    api: "serial"
  },
  sensors: {
    goal: "Distinguish bias from noise and choose a threshold using repeated measurements.",
    heading: "Two sensors can disagree in the same light",
    text: "Proprioceptive sensors describe the robot itself. An encoder reports rotation and an IMU measures acceleration and angular velocity. Exteroceptive sensors look outward. A camera samples an image, a reflectance sensor measures returned infrared light and LiDAR estimates distance using light.",
    example: "Place both light sensors side by side. Suppose one reads 490, 491, 489 and the other reads 540, 541, 539. Both are precise because each set is tightly grouped. You need a reference to decide which is more accurate. Repeated measurements can reduce random scatter while leaving a steady offset intact.",
    detail: "Record several samples for each sensor in shade and light. If shade reaches 340 and light starts at 500, a threshold of 420 gives room on both sides. Test halfway between those conditions. If the ranges overlap, a single cutoff cannot separate every observation. Try improving sensor placement or using different thresholds to enter and leave a state.",
    prompt: "Raise the noise level. How many decisions change even though the test conditions stay the same? Move the threshold and explain which errors become more common.",
    more: "Normalize each sensor using its own dark and bright readings. What goes wrong if those two readings are equal?",
    api: "serial"
  },
  feedback: {
    goal: "Read a signed error trace and explain how each controller term changes the response.",
    heading: "How much correction is enough?",
    text: "A timed turn runs open loop. A line follower measures where the stripe appears, steers, then measures again. Its setpoint is the desired position of the stripe. Define error as target minus measurement and decide which steering direction reduces a positive error. Check the sign at low speed before tuning.",
    example: "If the target is 0 and the measurement is −3, the error is +3. A proportional gain of 2 asks for +6 units of correction. Bang-bang control would request the same fixed correction for any positive error. Near the line that can send the robot back and forth across the target.",
    detail: "P acts on the current error. I accumulates error over time and can counter a persistent bias, but it can keep growing while the motors are already at their limits. D responds to how quickly error changes and can damp a swing. Noisy readings can also produce large derivative spikes. Change one gain at a time and compare runs after the same disturbance.",
    prompt: "Set all gains to zero. Add P, then D. Which run crosses the target most often? Add a little I and look for a change in the final offset.",
    more: "Compare the largest deviation with the time it takes to settle. Which matters more on a narrow track?",
    api: "motors"
  },
  sampling: {
    goal: "Choose a sampling rate and compare smoothing against response time.",
    heading: "The cost of a steadier trace",
    text: "A sensor reports snapshots. Sampling every 50 ms gives 20 readings per second. A robot moving at 30 cm/s travels 1.5 cm between readings. A narrow stripe can pass under the sensor between samples. Smoothing cannot recover a missed event.",
    example: "A moving average gives equal weight to the last N readings. For 10, 10, 10, 10, 60 the five-sample mean is 20. An exponential moving average (EMA) stores one previous estimate. With α = 0.5, a previous estimate of 10 and a new reading of 60 produce 35. Each update keeps a fraction of the past.",
    detail: "The update is previous + α × (reading − previous). At α = 1 the output follows the input exactly. A small α suppresses jitter and delays changes. Keep the same α and double the sampling rate. More updates now happen in each second, so the physical delay changes too. Use Serial Plotter to compare both traces on the same time axis.",
    prompt: "Find a setting that hides most of the noise. How far would the robot travel before the filtered reading crosses the halfway point?",
    more: "Try a one-sample moving average. Explain why the trace lies on top of the raw measurements.",
    api: "serial"
  },
  vision: {
    goal: "Turn a color image into a mask and explain when that mask can mislead a robot.",
    heading: "From pixels to a target",
    text: "A color image is a grid. Each pixel here stores red, green and blue intensities from 0 to 255. Grayscale reduces those channels to one brightness value. Two differently colored regions can have similar brightness, so converting early can discard useful evidence.",
    example: "For a red target, subtract the larger of green and blue from red. A pixel (200, 80, 50) scores 120. A white highlight (240, 240, 240) scores zero. Keep pixels above a cutoff to produce a binary mask. White means selected. This is segmentation. Grouping selected pixels and reporting a box around an object is one way to perform detection.",
    detail: "A mask’s average horizontal position can suggest a steering direction. Two red objects can put that average in empty space. A larger patch might be closer or simply larger in the world. A second view or known object size can help with depth. A learned detector can use richer patterns, but still needs testing under new lighting.",
    prompt: "Predict which part of the sample disappears first as you raise the threshold. What else could share the target’s color?",
    more: "Compare a rule you can write in one line with a detector learned from examples. List scenes that would test both fairly.",
    api: "serial"
  },
  actuation: {
    goal: "Choose a motor for a task and distinguish drive duty cycle from servo position commands.",
    heading: "A motor has to move a load",
    text: "A brushed DC motor uses mechanical contacts to switch current. A brushless motor relies on electronic switching. A stepper advances through commanded increments and can miss steps under load. A hobby position servo combines a motor, gears, a sensor and a controller to hold a requested angle.",
    example: "A motor driver switches power to a DC motor. At 25% duty, a 5 V pulse is high for one quarter of each period. The ideal average applied voltage in this model is 1.25 V. Static friction may keep the shaft still. At the same duty a lightly loaded wheel may already be turning.",
    detail: "Torque describes turning effort. A pen pressing on paper needs more torque than a pen moving through air. A hobby servo interprets pulse width as a position request. The DC motor duty model below does not predict a safe servo angle. Check the mechanism with staff before applying power and stop if it binds.",
    prompt: "Compare the waveform at 25% and 75%. Which part of the waveform stays fixed? Increase load and explain the speed change.",
    more: "Why might a position servo draw current while its output shaft is stationary?",
    api: "servo"
  },
  mechanisms: {
    goal: "Use tooth counts to predict speed, direction and torque at a mechanism’s output.",
    heading: "Trade speed for turning effort",
    text: "Meshing gear teeth travel the same distance at their point of contact. A larger gear needs more tooth movements for a full revolution. Two external gears rotate in opposite directions. Count teeth before deciding which way a ratio should go.",
    example: "A 12-tooth driver turns a 36-tooth output. Three input turns produce one output turn. An input of 120 rpm gives 40 rpm at the output and ideally three times the torque. Friction reduces the torque available to the pen. Gearing alone cannot increase mechanical power.",
    detail: "A linkage constrains how parts move. One independently controlled joint gives one degree of freedom. Moving a pen farther from a pivot makes a wider arc for the same angular travel. It also increases the torque needed to resist the same sideways force. Compare that trade-off with using a larger wheel on a drivetrain.",
    prompt: "Swap the driver and output sizes. What happens to the speed, and what becomes harder to move?",
    more: "Sketch two pen positions for the same servo angle. Compare the arc length and pressure at the tip.",
    api: "servo"
  },
  autonomy: {
    goal: "Describe a behavior as states, events and transitions that stay responsive to sensors.",
    heading: "What should the robot remember?",
    text: "A reactive controller responds to current readings. A deliberative system can choose a route using a model of the world. Between them, a small state machine gives a robot memory of what it was doing when a reading arrived.",
    example: "Consider a delivery cart at a crossing. In Waiting, a clear signal allows movement. In Moving, an obstacle sends it to Stopped. A clear reading alone might be insufficient to restart if an operator must first acknowledge the stop. One input has different effects depending on the active state.",
    detail: "Keep sensing, transition decisions and motor actions separate. Store the time of entry when the state changes. Compare elapsed time with a limit on each pass through loop(). A long delay would prevent another check while the cart is waiting. Define a safe response for missing readings before trying a full run.",
    prompt: "Send an obstacle twice, then a clear reading. Predict the active state after each event. Which transition needs a separate restart?",
    more: "Draw a transition for a sensor timeout. Decide which state should own the recovery decision.",
    api: "programming"
  },
  localization: {
    goal: "Track a robot’s pose and distinguish a map observation from an estimate of position.",
    heading: "A small heading error travels with you",
    text: "Pose combines position and orientation. Wheel odometry estimates how the pose changes using wheel travel. When the wheel distances agree, the estimate moves straight ahead. When they differ, the estimated heading changes. Each step starts from the previous estimate.",
    example: "Drive one meter with a heading error of just 5°. The sideways error is already about 9 cm. A wheel can slip while the encoder keeps counting. Repeating a test on different surfaces helps separate a consistent wheel-size error from occasional slip.",
    detail: "An occupancy grid divides space into cells. A range measurement can mark cells along a beam as likely free and the endpoint as likely occupied. Space behind the obstacle remains unknown. A bad pose places the observation in the wrong cells. SLAM estimates a map and a trajectory together. A planner can then search for connected free cells with enough room for the chassis.",
    prompt: "Set bias to zero, then introduce a small turn error. Where do the two paths separate most? What landmark could help correct the estimate?",
    more: "Explain why observing the same doorway twice could improve a map.",
    api: "reference"
  },
  integration: {
    goal: "Isolate a failure with a repeatable experiment and a useful observation.",
    heading: "The robot turns too early. Where do you look?",
    text: "Start with a short failure report. Record the starting pose, surface, lighting, expected event and observed motion. Run the same setup again. A consistent wrong turn and an occasional stop suggest different experiments.",
    example: "Log time, raw reading, active state and motor request around the turn. If the reading changes first, inspect the sensor and scene. If the state changes despite a steady reading, inspect the transition. If the request stays steady while motion changes, inspect the mechanism and power.",
    detail: "Test components separately, then join two at a time. A sensor that works alone may behave differently when a motor shakes its mount. Keep one known working version. After a change, repeat the original test and one previously successful case. Count successes over several runs instead of choosing the best run.",
    prompt: "A cart fails only near a window. Design a test that changes lighting without changing the starting position. What result would rule out your explanation?",
    more: "Compare failure rates for two starting poses. What other variable would you hold fixed?",
    api: "diagnostics"
  },
  future: {
    goal: "Evaluate a robot by its environment, its users and the consequences of a mistake.",
    heading: "Where does autonomy help?",
    text: "Compare a factory arm behind a barrier with an assistive arm beside a person. Both may move a cup. The factory can standardize the cup and the start position. The assistive system has to handle unusual objects, changing intentions and unexpected contact.",
    example: "A medical robot can let a clinician direct motion while software limits a movement. A rover on another planet may need to avoid obstacles before a human can reply. The useful question is which decisions the machine should make locally and which need human judgment.",
    detail: "Learning from examples can improve recognition across varied scenes. A new environment can still produce an unfamiliar input. Ask what evidence the system records, when it stops and how a person can take over. Apply these questions to a project you might explore at CMU’s Robotics Club.",
    prompt: "Pick one lab robot and change its setting to a crowded hallway. Which assumption fails first? Explain one test you would run before allowing it to move.",
    more: "Write a demonstration report that includes a failure, a recovery and one limitation that remains.",
    api: "help"
  }
};

const labs = {
  Square: {
    goal: "Drive a square and explain how wheel commands change the path.",
    kit: "Romi, USB data cable, charged batteries and a clear floor with a marked start.",
    steps: ["Verify the board and upload a blink test with the wheels lifted.", "Test forward travel and a single turn separately. Record the time and effort for each.", "Combine the movements and compare the finish pose with the starting mark."],
    check: "Show a complete square and identify where the largest drift enters.",
    fix: "If a straight segment curves, compare both wheels and check for rubbing before changing turn timing.",
    stretch: "Compare a timed side with a distance measured by encoders.",
    api: "motors"
  },
  Photovore: {
    goal: "Steer toward light using two calibrated sensor readings.",
    kit: "Romi, breadboard, two photoresistors, fixed resistors, jumpers and a light source.",
    steps: ["With power off, trace each voltage divider and check the shared ground with staff.", "Read both channels in shade and light. Record ranges and which channel faces left.", "Test steering from each side, then start farther from the source."],
    check: "Demonstrate an approach to the light from the assigned starting spot and explain the sensor response.",
    fix: "Shade one sensor at a time. If both channels move together, check the junction rows and ambient reflections.",
    stretch: "Adapt to a change in room lighting.",
    api: "serial"
  },
  Control: {
    goal: "Follow a marked track using continuous feedback.",
    kit: "Romi, reflectance array, line track and the QTRSensors version in the Arduino guide.",
    steps: ["Check array alignment with staff. Sample the line and background with every sensor.", "Confirm the correction direction at low speed on a straight section.", "Change one gain per run. Record oscillations, lost turns and lap time."],
    check: "Show repeatable line following on the race course and explain your tuning choices.",
    fix: "If steering increases the offset, check sensor ordering and the sign of the error.",
    stretch: "Reduce lap time without losing the line.",
    api: "install"
  },
  Servo: {
    goal: "Turn controlled joint motion into a drawing.",
    kit: "Romi, course servo, approved linkage, pen and paper.",
    steps: ["Confirm wiring and safe travel with staff before powering the servo.", "With power off, fit the mechanism and check clearance throughout the approved range.", "Try a short stroke, inspect the path and refine the drawing."],
    check: "Produce artwork and show how joint motion creates a chosen feature.",
    fix: "Stop if the mechanism binds. Disconnect power and check pen pressure and clearance with staff.",
    stretch: "Combine repeated strokes into a more complex pattern.",
    api: "servo"
  },
  Pathfinder: {
    goal: "Navigate an obstacle course by combining sensing, decisions and motion.",
    kit: "Romi, course distance sensor, approved scanning assembly and a marked test area.",
    steps: ["Draw states, transitions and a safe stop for missing data.", "Check each sensor direction and test behaviors separately in a clear area.", "Integrate the behaviors. Repeat the course from several starting poses."],
    check: "Demonstrate autonomous navigation and explain one transition using an observed reading.",
    fix: "Log one event before and after a wrong turn. Check whether the sensor, state or wheel request changed first.",
    stretch: "Compare wheel odometry with the observed route.",
    api: "programming"
  }
};
