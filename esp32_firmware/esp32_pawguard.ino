/*
  ================================================================================
  PawGuard ESP32 Remote Pet Monitoring Wearable Firmware — v2.0 Production
  ================================================================================
  
  CUSTOMER CAPTIVE PORTAL WI-FI PROVISIONING & CLOUD TELEMETRY STREAMING
  
  Features:
  1. Captive Portal Wi-Fi Provisioning (No hardcoded Wi-Fi passwords!)
     - Auto-launches SoftAP ("PawGuard-Setup-001") on 192.168.4.1 if no saved Wi-Fi
     - Customer connects phone/laptop to AP -> enters home Wi-Fi & Device ID
     - Saves credentials permanently in ESP32 Non-Volatile Storage (Preferences NVS)
     - Auto-reconnects on power-up & auto-recovers if Wi-Fi drops
  
  2. Cloud Telemetry Ingestion (HTTP POST to PawGuard Cloud API)
     - Periodically sends REAL sensor JSON payload every 3 seconds
     - Endpoint: http://YOUR-CLOUD-BACKEND.com/api/pet-data
  
  3. Real Sensor Telemetry Enforcement (NO FAKE / DEMO DATA):
     - DS18B20 Temp Sensor (GPIO 4): Sends real float °C or null if disconnected
     - MAX30102 Pulse Oximeter (I2C 21/22): Sends real BPM when pulse detected; null if finger removed
     - NEO-6M GPS (Serial2 16/17): Sends gpsFixed: true and real Lat/Lng only when satellite lock achieved; null when searching
  
  Sensors & Pinout:
  - DS18B20 Temp Sensor:   GPIO 4 (OneWire)
  - MAX30102 Heart Rate:   I2C SDA (GPIO 21), SCL (GPIO 22)
  - NEO-6M / GPS6MV2:     Serial2 RX (GPIO 16), TX (GPIO 17) [9600 Baud]
  ================================================================================
*/

#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <DNSServer.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include "MAX30105.h"        // SparkFun MAX3010x library
#include "heartRate.h"
#include <TinyGPS++.h>

// -----------------------------------------------------------------------------
// Global Configuration & Preferences
// -----------------------------------------------------------------------------
Preferences preferences;

String wifiSSID     = "";
String wifiPassword = "";
String deviceId     = "PAWGUARD-001";
String cloudApiUrl  = "http://192.168.1.100:5000/api/pet-data"; // Replace with your cloud URL (e.g. Render/AWS)

bool isProvisioned  = false;
bool apModeActive   = false;

const byte DNS_PORT = 53;
DNSServer dnsServer;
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
float beatsPerMinute = 0;
int beatAvg = 0;
bool pulseDetected = false;

// 3. NEO-6M GPS Module
TinyGPSPlus gps;
HardwareSerial gpsSerial(2); // Serial2 on GPIO 16 (RX), GPIO 17 (TX)

// Timer for telemetry POST loop
unsigned long lastPostTime = 0;
const unsigned long POST_INTERVAL_MS = 3000; // Send reading every 3 seconds

// -----------------------------------------------------------------------------
// Captive Portal HTML Web Page
// -----------------------------------------------------------------------------
const char PROGMEM SETUP_HTML[] = R"rawliteral(
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>PawGuard Belt Wi-Fi Provisioning</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 20px; display: flex; justify-content: center; }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 24px; max-width: 400px; width: 100%; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
    h2 { color: #38bdf8; margin-top: 0; text-align: center; font-size: 22px; }
    p { font-size: 14px; color: #94a3b8; text-align: center; }
    label { display: block; font-size: 13px; font-weight: 600; color: #cbd5e1; margin-top: 14px; margin-bottom: 4px; }
    input { width: 100%; padding: 10px 12px; border-radius: 6px; border: 1px solid #475569; background: #0f172a; color: #fff; font-size: 14px; box-sizing: border-box; }
    input:focus { border-color: #38bdf8; outline: none; }
    button { width: 100%; background: linear-gradient(135deg, #0284c7, #06b6d4); color: white; border: none; padding: 12px; border-radius: 6px; font-size: 15px; font-weight: 700; margin-top: 20px; cursor: pointer; }
    button:hover { opacity: 0.9; }
    .footer { text-align: center; font-size: 11px; color: #64748b; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <h2>🐶 PawGuard Setup</h2>
    <p>Connect your pet's PawGuard belt to your home Wi-Fi network.</p>
    <form action="/save" method="POST">
      <label>Device ID / Belt Serial</label>
      <input type="text" name="deviceid" value="PAWGUARD-001" required>

      <label>Home Wi-Fi Network Name (SSID)</label>
      <input type="text" name="ssid" placeholder="Enter Wi-Fi Name" required>

      <label>Wi-Fi Password</label>
      <input type="password" name="password" placeholder="Enter Wi-Fi Password">

      <label>Cloud API Endpoint (Optional)</label>
      <input type="text" name="cloudurl" value="http://your-pawguard-backend.onrender.com/api/pet-data">

      <button type="submit">Connect PawGuard Belt</button>
    </form>
    <div class="footer">PawGuard Wearable IoT • Secure Hardware Provisioning</div>
  </div>
</body>
</html>
)rawliteral";

// -----------------------------------------------------------------------------
// Captive Portal Handlers
// -----------------------------------------------------------------------------
void handleRoot() {
  server.send(200, "text/html", SETUP_HTML);
}

void handleSave() {
  if (server.hasArg("ssid") && server.hasArg("deviceid")) {
    wifiSSID     = server.arg("ssid");
    wifiPassword = server.arg("password");
    deviceId     = server.arg("deviceid");
    
    if (server.hasArg("cloudurl") && server.arg("cloudurl").length() > 5) {
      cloudApiUrl = server.arg("cloudurl");
    }

    // Save to Non-Volatile Storage (Preferences NVS)
    preferences.begin("pawguard", false);
    preferences.putString("ssid", wifiSSID);
    preferences.putString("password", wifiPassword);
    preferences.putString("deviceid", deviceId);
    preferences.putString("cloudurl", cloudApiUrl);
    preferences.end();

    String responseHtml = "<html><body style='background:#0f172a;color:#38bdf8;font-family:sans-serif;text-align:center;padding:50px;'>"
                          "<h2>✅ Credentials Saved!</h2>"
                          "<p style='color:#94a3b8;'>PawGuard belt is restarting and connecting to <strong>" + wifiSSID + "</strong>...</p>"
                          "</body></html>";
    server.send(200, "text/html", responseHtml);
    delay(2000);
    ESP.restart();
  } else {
    server.send(400, "text/plain", "Missing Wi-Fi SSID or Device ID");
  }
}

void startCaptivePortal() {
  apModeActive = true;
  WiFi.mode(WIFI_AP);
  String apName = "PawGuard-Setup-" + deviceId;
  WiFi.softAP(apName.c_str());

  IPAddress apIP = WiFi.softAPIP();
  Serial.print("📡 Captive Portal AP Started: ");
  Serial.println(apName);
  Serial.print("   Access Portal Page at: http://");
  Serial.println(apIP);

  dnsServer.start(DNS_PORT, "*", apIP);

  server.on("/", HTTP_GET, handleRoot);
  server.on("/save", HTTP_POST, handleSave);
  server.onNotFound(handleRoot); // Redirect all captive portal requests to setup
  server.begin();
}

// -----------------------------------------------------------------------------
// Cloud Telemetry HTTP POST Handler
// -----------------------------------------------------------------------------
void sendTelemetryToCloud() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("⚠️ Cloud POST skipped: Wi-Fi disconnected");
    return;
  }

  // 1. Read DS18B20 Temp (°C)
  tempSensors.requestTemperatures();
  float rawTemp = tempSensors.getTempCByIndex(0);
  bool isTempValid = (rawTemp != DEVICE_DISCONNECTED_C && rawTemp > -50 && rawTemp < 100);

  // 2. Read MAX30102 Pulse Oximeter
  long irValue = particleSensor.getIR();
  int rawHr = (int)beatAvg;
  // If IR value is low, no finger/skin contact is made -> set pulse invalid
  bool isHrValid = (irValue > 50000 && rawHr > 30 && rawHr < 220);

  // 3. Read NEO-6M GPS Data
  bool isGpsFixed = gps.location.isValid() && (gps.location.age() < 5000);
  double lat = isGpsFixed ? gps.location.lat() : 0.0;
  double lng = isGpsFixed ? gps.location.lng() : 0.0;
  uint32_t satellites = gps.satellites.isValid() ? gps.satellites.value() : 0;
  int rssi = WiFi.RSSI();

  // Construct JSON Body Safely (Strict Real Data: null if sensor unavailable)
  String jsonBody = "{";
  jsonBody += "\"deviceId\":\"" + deviceId + "\",";
  
  if (isTempValid) {
    jsonBody += "\"temperature\":" + String(rawTemp, 2) + ",";
  } else {
    jsonBody += "\"temperature\":null,";
  }

  if (isHrValid) {
    jsonBody += "\"heartRate\":" + String(rawHr) + ",";
  } else {
    jsonBody += "\"heartRate\":null,";
  }

  jsonBody += "\"irValue\":" + String(irValue) + ",";
  jsonBody += "\"gpsFixed\":" + String(isGpsFixed ? "true" : "false") + ",";

  if (isGpsFixed) {
    jsonBody += "\"latitude\":" + String(lat, 6) + ",";
    jsonBody += "\"longitude\":" + String(lng, 6) + ",";
  } else {
    jsonBody += "\"latitude\":null,";
    jsonBody += "\"longitude\":null,";
  }

  jsonBody += "\"satellites\":" + String(satellites) + ",";
  jsonBody += "\"wifiRSSI\":" + String(rssi);
  jsonBody += "}";

  // HTTP POST Call
  HTTPClient http;
  http.begin(cloudApiUrl);
  http.addHeader("Content-Type", "application/json");
  
  Serial.print("🚀 Sending Telemetry to Cloud API [");
  Serial.print(cloudApiUrl);
  Serial.println("]...");
  Serial.println("   Payload: " + jsonBody);

  int httpResponseCode = http.POST(jsonBody);
  if (httpResponseCode > 0) {
    String response = http.getString();
    Serial.printf("✅ Cloud Ingestion Success (Code %d): %s\n", httpResponseCode, response.c_str());
  } else {
    Serial.printf("❌ Cloud POST Failed, HTTP Error: %s\n", http.errorToString(httpResponseCode).c_str());
  }

  http.end();
}

// Retain local /data GET endpoint for Arduino Serial debugging
void handleLocalGetData() {
  tempSensors.requestTemperatures();
  float rawTemp = tempSensors.getTempCByIndex(0);
  bool isTempValid = (rawTemp != DEVICE_DISCONNECTED_C && rawTemp > -50);

  long irValue = particleSensor.getIR();
  int rawHr = (int)beatAvg;
  bool isHrValid = (irValue > 50000 && rawHr > 30);

  bool isGpsFixed = gps.location.isValid() && (gps.location.age() < 5000);
  double lat = isGpsFixed ? gps.location.lat() : 0.0;
  double lng = isGpsFixed ? gps.location.lng() : 0.0;

  String json = "{";
  json += "\"deviceId\":\"" + deviceId + "\",";
  json += "\"temperature\":" + (isTempValid ? String(rawTemp, 2) : "null") + ",";
  json += "\"heartRate\":" + (isHrValid ? String(rawHr) : "null") + ",";
  json += "\"irValue\":" + String(irValue) + ",";
  json += "\"gpsFixed\":" + String(isGpsFixed ? "true" : "false") + ",";
  json += "\"latitude\":" + (isGpsFixed ? String(lat, 6) : "null") + ",";
  json += "\"longitude\":" + (isGpsFixed ? String(lng, 6) : "null") + ",";
  json += "\"satellites\":" + String(gps.satellites.isValid() ? gps.satellites.value() : 0) + ",";
  json += "\"wifiConnected\":" + String(WiFi.status() == WL_CONNECTED ? "true" : "false") + ",";
  json += "\"deviceOnline\":true";
  json += "}";

  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", json);
}

// -----------------------------------------------------------------------------
// Setup & Main Loop
// -----------------------------------------------------------------------------
void setup() {
  Serial.begin(115200);
  Serial.println("\n==============================================");
  Serial.println("   PawGuard Wearable Firmware v2.0 Booting");
  Serial.println("==============================================");

  // Read stored Wi-Fi credentials from Preferences NVS
  preferences.begin("pawguard", true);
  wifiSSID     = preferences.getString("ssid", "");
  wifiPassword = preferences.getString("password", "");
  deviceId     = preferences.getString("deviceid", "PAWGUARD-001");
  cloudApiUrl  = preferences.getString("cloudurl", "http://192.168.1.100:5000/api/pet-data");
  preferences.end();

  // Initialize DS18B20 Temp Sensor
  tempSensors.begin();

  // Initialize MAX30102 Heart Rate Sensor (I2C)
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("⚠️ MAX30102 pulse sensor not detected on I2C. Check wiring.");
  } else {
    particleSensor.setup(); 
    particleSensor.setPulseAmplitudeRed(0x0A);
    Serial.println("✅ MAX30102 Pulse Sensor Initialized.");
  }

  // Initialize NEO-6M GPS (Serial2: RX=16, TX=17)
  gpsSerial.begin(9600, SERIAL_8N1, 16, 17);
  Serial.println("✅ NEO-6M GPS Serial Initialized.");

  // Wi-Fi Connection logic
  if (wifiSSID.length() > 0) {
    Serial.print("Connecting to Saved Home Wi-Fi SSID: ");
    Serial.println(wifiSSID);
    WiFi.mode(WIFI_STA);
    WiFi.begin(wifiSSID.c_str(), wifiPassword.c_str());

    int attempt = 0;
    while (WiFi.status() != WL_CONNECTED && attempt < 20) {
      delay(500);
      Serial.print(".");
      attempt++;
    }

    if (WiFi.status() == WL_CONNECTED) {
      Serial.println("\n✅ Connected to Wi-Fi!");
      Serial.print("   ESP32 Local IP: ");
      Serial.println(WiFi.localIP());
      isProvisioned = true;

      // Start local debugging webserver
      server.on("/data", HTTP_GET, handleLocalGetData);
      server.begin();
    } else {
      Serial.println("\n❌ Failed to connect to saved Wi-Fi. Launching Captive Portal setup...");
      startCaptivePortal();
    }
  } else {
    Serial.println("ℹ️ No saved Wi-Fi credentials found. Launching Captive Portal setup...");
    startCaptivePortal();
  }
}

void loop() {
  if (apModeActive) {
    dnsServer.processNextRequest();
    server.handleClient();
    return;
  }

  // Handle local webserver requests
  server.handleClient();

  // Continuously encode GPS NMEA stream
  while (gpsSerial.available() > 0) {
    gps.encode(gpsSerial.read());
  }

  // Process MAX30102 Pulse Beat
  long irValue = particleSensor.getIR();
  if (checkForBeat(irValue) == true) {
    long delta = millis() - lastBeat;
    lastBeat = millis();
    beatsPerMinute = 60 / (delta / 1000.0);
    if (beatsPerMinute < 220 && beatsPerMinute > 30) {
      beatAvg = (int)beatsPerMinute;
      pulseDetected = true;
    }
  }

  // Periodic Telemetry HTTP POST Loop
  if (millis() - lastPostTime >= POST_INTERVAL_MS) {
    lastPostTime = millis();
    sendTelemetryToCloud();
  }
}
