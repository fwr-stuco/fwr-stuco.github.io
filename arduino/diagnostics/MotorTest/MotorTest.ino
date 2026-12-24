#include <Romi32U4.h>
// Secure the chassis with both wheels clear before powering on.
Romi32U4Motors motors;
Romi32U4ButtonA buttonA;

void setup() {
  motors.setSpeeds(0, 0);
  buttonA.waitForRelease();
  buttonA.waitForButton();
  motors.setSpeeds(60, 60);
  delay(300);
  motors.setSpeeds(0, 0);
}

void loop() {}
