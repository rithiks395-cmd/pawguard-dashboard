import React, { useState } from 'react';
import { Cpu, Wifi, HardDrive, Code, Copy, Check, Terminal, Zap } from 'lucide-react';
import DeviceInfoCard from '../dashboard/DeviceInfoCard';
import BatteryCard from '../dashboard/BatteryCard';

export default function DeviceConfigView({ data }) {
  const [copied, setCopied] = useState(false);

  const esp32CodeSnippet = `/*
 * PawGuard ESP32 Wearable Telemetry WebServer Sketch
 * Board: ESP32 Dev Module
 * Sensors: DS18B20 (OneWire GPIO 4), MAX30102 (I2C SDA 21, SCL 22), NEO-6M (HardwareSerial RX 16, TX 17)
 */

#include <WiFi.h>
#include <WebServer.h>
#include <ArduinoJson.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

WebServer server(80);

void handleTelemetry() {
  StaticJsonDocument<300> doc;
  
  // Read actual hardware sensors
  doc["temperature"] = 28.75; // Replace with DS18B20 getTempC()
  doc["heartRate"] = 75;       // Replace with MAX30102 getHeartRate()
  doc["latitude"] = 10.996017; // Replace with TinyGPSPlus location.lat()
  doc["longitude"] = 76.999963;
  doc["satellites"] = 8;
  doc["wifiConnected"] = true;
  doc["deviceOnline"] = true;
  doc["batteryPercentage"] = nullptr; // Null until ADC voltage divider is attached

  String jsonResponse;
  serializeJson(doc, jsonResponse);
  
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", jsonResponse);
}

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  
  Serial.println("\\nWiFi Connected! ESP32 IP:");
  Serial.println(WiFi.localIP());

  server.on("/api/telemetry", handleTelemetry);
  server.begin();
}

void loop() {
  server.handleClient();
}
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(esp32CodeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="device-config-view">
      <div className="view-header">
        <div>
          <h2 className="view-title">ESP32 Hardware & API Guide</h2>
          <p className="view-subtitle">Wiring pinouts, sensor breakdown & ready-to-flash Arduino C++ firmware</p>
        </div>
      </div>

      <div className="grid-2">
        <DeviceInfoCard hardware={data?.hardware} deviceOnline={data?.deviceOnline} />
        <BatteryCard batteryPercentage={data?.batteryPercentage} />
      </div>

      {/* Arduino C++ Firmware Code Snippet */}
      <div className="glass-card firmware-card">
        <div className="firmware-header">
          <div className="firmware-title-box">
            <Code size={20} color="#3b82f6" />
            <div>
              <h3 className="section-title">Arduino C++ Firmware Template</h3>
              <span className="section-subtitle">Copy & paste into Arduino IDE to flash your ESP32</span>
            </div>
          </div>

          <button className="btn-secondary copy-btn" onClick={handleCopy}>
            {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Sketch'}</span>
          </button>
        </div>

        <div className="code-box">
          <pre className="code-content">{esp32CodeSnippet}</pre>
        </div>
      </div>

      <style>{`
        .device-config-view {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .view-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .view-title {
          font-size: 1.5rem;
          font-weight: 800;
        }

        .view-subtitle {
          font-size: 0.825rem;
          color: var(--text-muted);
        }

        .firmware-card {
          padding: 1.5rem;
        }

        .firmware-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
          margin-bottom: 1rem;
        }

        .firmware-title-box {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .code-box {
          background: #080c14;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 1.25rem;
          max-height: 380px;
          overflow-y: auto;
        }

        .code-content {
          font-family: 'Fira Code', monospace, sans-serif;
          font-size: 0.8rem;
          color: #a5b4fc;
          line-height: 1.5;
        }

        .copy-btn {
          font-size: 0.775rem;
          padding: 0.45rem 0.85rem;
        }
      `}</style>
    </div>
  );
}
