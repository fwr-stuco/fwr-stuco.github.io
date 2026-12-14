#include <Romi32U4.h>


void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.print(analogRead(A2));
  Serial.print(",");
  Serial.println(analogRead(A0));
  delay(50);
}
