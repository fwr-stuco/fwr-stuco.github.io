#include <Romi32U4.h>
Romi32U4Encoders encoders;

void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.print(encoders.getCountsLeft());
  Serial.print(",");
  Serial.println(encoders.getCountsRight());
  delay(100);
}
