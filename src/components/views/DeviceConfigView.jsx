import React, { useState } from 'react';
import { Cpu, Wifi, HardDrive, Code, Copy, Check, Terminal, Zap, Shield, Globe } from 'lucide-react';
import DeviceInfoCard from '../dashboard/DeviceInfoCard';
import BatteryCard from '../dashboard/BatteryCard';

export default function DeviceConfigView({ data }) {
  const [copied, setCopied] = useState(false);

  const deviceId = data?.deviceId || 'PAWGUARD-001';

  const esp32CodeSnippet = `/*
 * PawGuard ESP32 Remote Pet Monitoring Firmware v2.0
 * Features: Captive Portal Wi-Fi Provisioning + HTTP POST Cloud Streaming
 * Board: ESP32 Dev Module
 * Sensors: DS18B20 (GPIO 4), MAX30102 (I2C SDA 21, SCL 22), NEO-6M GPS (RX 16, TX 17)
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <DNSServer.h>
#include <WebServer.h>

// Full source code located in esp32_firmware/esp32_pawguard.ino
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
          <h2 className="view-title">ESP32 Hardware & Cloud Provisioning Guide</h2>
          <p className="view-subtitle">Device ID association, Wi-Fi captive portal setup & cloud endpoint specs</p>
        </div>

        <div className="device-id-badge">
          <Shield size={16} color="#3b82f6" />
          <span>Active Device: <strong>{deviceId}</strong></span>
        </div>
      </div>

      <div className="grid-2">
        <DeviceInfoCard hardware={data?.hardware} deviceOnline={data?.deviceOnline} />
        <BatteryCard batteryPercentage={data?.batteryPercentage} />
      </div>

      {/* Customer Wi-Fi Provisioning Instructions Card */}
      <div className="glass-card setup-steps-card">
        <h3 className="section-title" style={{ marginBottom: '1rem', color: 'var(--accent-cyan)' }}>
          📶 Customer 3-Step Wi-Fi Setup Guide
        </h3>
        
        <div className="steps-grid">
          <div className="step-box">
            <div className="step-num">1</div>
            <div>
              <strong className="step-title">Power On Wearable Belt</strong>
              <p className="step-desc">Put belt on pet and turn on power switch. The belt LED will flash blue.</p>
            </div>
          </div>

          <div className="step-box">
            <div className="step-num">2</div>
            <div>
              <strong className="step-title">Connect to Wi-Fi Setup AP</strong>
              <p className="step-desc">Open phone Wi-Fi settings, connect to <code>PawGuard-Setup-001</code>. The setup page opens automatically.</p>
            </div>
          </div>

          <div className="step-box">
            <div className="step-num">3</div>
            <div>
              <strong className="step-title">Enter Home Wi-Fi Password</strong>
              <p className="step-desc">Select home Wi-Fi SSID, enter password, and save. Belt connects to cloud automatically!</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cloud Endpoint Specs */}
      <div className="glass-card firmware-card">
        <div className="firmware-header">
          <div className="firmware-title-box">
            <Globe size={20} color="#3b82f6" />
            <div>
              <h3 className="section-title">PawGuard Production Cloud Endpoint</h3>
              <span className="section-subtitle">HTTP POST Ingestion API Schema</span>
            </div>
          </div>

          <button className="btn-secondary copy-btn" onClick={handleCopy}>
            {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy Code Snippet'}</span>
          </button>
        </div>

        <div className="code-box">
          <pre className="code-content">{`POST /api/pet-data
Content-Type: application/json

{
  "deviceId": "${deviceId}",
  "temperature": 29.00,
  "heartRate": 72,
  "irValue": 12000,
  "gpsFixed": true,
  "latitude": 11.0168,
  "longitude": 76.9558,
  "satellites": 8,
  "wifiRSSI": -50
}`}</pre>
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

        .device-id-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(59, 130, 246, 0.12);
          border: 1px solid rgba(59, 130, 246, 0.3);
          padding: 0.5rem 0.9rem;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          color: var(--text-primary);
        }

        .setup-steps-card {
          padding: 1.5rem;
        }

        .steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1rem;
        }

        .step-box {
          display: flex;
          gap: 1rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          padding: 1rem;
          border-radius: var(--radius-sm);
        }

        .step-num {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--accent-blue);
          color: white;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .step-title {
          font-size: 0.9rem;
          color: var(--text-primary);
          display: block;
          margin-bottom: 0.25rem;
        }

        .step-desc {
          font-size: 0.775rem;
          color: var(--text-muted);
          margin: 0;
          line-height: 1.4;
        }

        .step-desc code {
          background: rgba(255, 255, 255, 0.1);
          padding: 2px 6px;
          border-radius: 4px;
          color: var(--accent-cyan);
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
          max-height: 280px;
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
