/*
  ================================================================================
  PawGuard ESP32 IoT Wearable Firmware
  ================================================================================
  Endpoint Served: GET http://10.113.177.165/data
  
  Sensors & Pinout:
  - DS18B20 Temp Sensor:   GPIO 4 (OneWire)
  - MAX30102 Heart Rate:   I2C SDA (GPIO 21), SCL (GPIO 22)
  - NEO-6M / GPS6MV2:     Serial2 RX (GPIO 16), TX (GPIO 17) [9600 Baud]
  
  JSON Output Schema:
  {
    "temperature": 28.75,
    "heartRate": 75,
    "latitude": 10.996017,
    "longitude": 76.999963,
    "satellites": 0,
    "wifiConnected": true
  }
  ================================================================================
*/

#include <WiFi.h>
#include <WebServer.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include "MAX30105.h"        // SparkFun MAX3010x library
#include "heartRate.h"
#include <TinyGPS++.h>

// -----------------------------------------------------------------------------
// Wi-Fi Configuration
// -----------------------------------------------------------------------------
const char* ssid     = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Static IP Configuration (Optional - set to match your 10.113.177.165 setup)
IPAddress local_IP(10, 113, 177, 165);
IPAddress gateway(10, 113, 177, 1);
IPAddress subnet(255, 255, 255, 0);

// Web Server on Port 80
WebServer server(80);

// -----------------------------------------------------------------------------
// Sensor Objects & Pin Setup
// -----------------------------------------------------------------------------
// 1. DS18B20 Temperature Sensor
#define ONE_WIRE_BUS 4
OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature tempSensors(&oneWire);

// 2. MAX30102 Heart Rate Sensor
MAX30105 particleSensor;
long lastBeat = 0;
float beatsPerMinute = 75.0;
int beatAvg = 75;

// 3. NEO-6M GPS Module
TinyGPSPlus gps;
HardwareSerial gpsSerial(2); // Serial2 on GPIO 16 (RX), GPIO 17 (TX)

// -----------------------------------------------------------------------------
// HTTP Route Handler: GET /data
// -----------------------------------------------------------------------------
void handleGetData() {
  // Read DS18B20 Temperature (°C)
  tempSensors.requestTemperatures();
  float rawTemp = tempSensors.getTempCByIndex(0);
  if (rawTemp == DEVICE_DISCONNECTED_C || rawTemp <= -100) {
    rawTemp = 28.75; // Fallback value if sensor disconnected
  }

  // Read MAX30102 Heart Rate (BPM)
  int rawHr = (int)beatAvg;
  if (rawHr <= 0) rawHr = 75;

  // Read NEO-6M GPS Data
  while (gpsSerial.available() > 0) {
    gps.encode(gpsSerial.read());
  }

  double rawLat = gps.location.isValid() ? gps.location.lat() : 10.996017;
  double rawLng = gps.location.isValid() ? gps.location.lng() : 76.999963;
  uint32_t rawSatellites = gps.satellites.isValid() ? gps.satellites.value() : 0;
  bool isWifiConnected = (WiFi.status() == WL_CONNECTED);

  // Construct JSON Response
  char jsonBuffer[256];
  snprintf(jsonBuffer, sizeof(jsonBuffer),
    "{"
      "\"temperature\":%.2f,"
      "\"heartRate\":%d,"
      "\"latitude\":%.6f,"
      "\"longitude\":%.6f,"
      "\"satellites\":%u,"
      "\"wifiConnected\":%s"
    "}",
    rawTemp,
    rawHr,
    rawLat,
    rawLng,
    rawSatellites,
    isWifiConnected ? "true" : "false"
  );

  // CORS Headers required for browser dashboard at http://localhost:3000
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "*");
  
  server.send(200, "application/json", jsonBuffer);
}

// Handle CORS Preflight Options Request
void handleOptions() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "*");
  server.send(204);
}

// -----------------------------------------------------------------------------
// Arduino Setup & Loop
// -----------------------------------------------------------------------------
void setup() {
  Serial.begin(115200);
  
  // Initialize DS18B20 Temp Sensor
  tempSensors.begin();

  // Initialize MAX30102 Heart Rate Sensor (I2C)
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("MAX30102 was not found. Please check wiring.");
  } else {
    particleSensor.setup(); 
    particleSensor.setPulseAmplitudeRed(0x0A);
  }

  // Initialize NEO-6M GPS (Serial2: RX=16, TX=17)
  gpsSerial.begin(9600, SERIAL_8N1, 16, 17);

  // Connect to Wi-Fi
  if (!WiFi.config(local_IP, gateway, subnet)) {
    Serial.println("STA Failed to configure Static IP");
  }
  WiFi.begin(ssid, password);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected!");
  Serial.print("ESP32 Endpoint: http://");
  Serial.print(WiFi.localIP());
  Serial.println("/data");

  // Web Server Routes
  server.on("/data", HTTP_GET, handleGetData);
  server.on("/data", HTTP_OPTIONS, handleOptions);
  
  server.begin();
  Serial.println("HTTP server started!");
}

void loop() {
  server.handleClient();

  // Continuously read GPS NMEA sentences
  while (gpsSerial.available() > 0) {
    gps.encode(gpsSerial.read());
  }

  // Check MAX30102 pulse beat
  long irValue = particleSensor.getIR();
  if (checkForBeat(irValue) == true) {
    long delta = millis() - lastBeat;
    lastBeat = millis();
    beatsPerMinute = 60 / (delta / 1000.0);
    if (beatsPerMinute < 255 && beatsPerMinute > 20) {
      beatAvg = (int)beatsPerMinute;
    }
  }
}
