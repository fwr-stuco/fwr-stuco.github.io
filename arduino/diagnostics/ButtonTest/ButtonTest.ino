#include <Romi32U4.h>
Romi32U4ButtonA buttonA;

void setup() {}

void loop() {
  ledYellow(buttonA.isPressed());
}
