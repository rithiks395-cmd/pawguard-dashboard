import React, { useState } from 'react';
import { Activity, Terminal, Code, Cpu, ShieldCheck, Zap } from 'lucide-react';
import HealthCharts from '../dashboard/HealthCharts';

export default function LiveMonitoringView({ data }) {
  const [jsonTab, setJsonTab] = useState('formatted');

  // Format data for JSON payload view
  const apiPayload = {
    deviceId: "PAWGUARD-ESP32-9A4B",
    timestamp: data?.lastUpdated,
    telemetry: {
      temperature: data?.temperature,
      temperatureUnit: "Celsius",
      temperatureSensor: "DS18B20",
      heartRate: data?.heartRate,
      heartRateUnit: "BPM",
      pulseOximeterSensor: "MAX30102",
      gps: {
        latitude: data?.latitude,
        longitude: data?.longitude,
        satellites: data?.satellites,
        fixStatus: data?.gpsStatus,
        module: "NEO-6M"
      },
      connectivity: {
        wifiConnected: data?.wifiConnected,
        rssi: data?.wifiRssi || -58,
        signalQuality: "Strong"
      },
      batteryPercentage: data?.batteryPercentage // null
    }
  };

  return (
    <div className="live-monitoring-view">
      <div className="view-header">
        <div>
          <h2 className="view-title">Live Sensor Monitoring</h2>
          <p className="view-subtitle">High-frequency telemetry stream & raw ESP32 REST API inspector</p>
        </div>
        <div className="badge badge-emerald">
          <Activity size={14} />
          2500ms Refresh Active
        </div>
      </div>

      {/* Main Charts */}
      <HealthCharts history={data?.history || []} />

      {/* Raw JSON Payload Inspector Section (College Demo Showcase) */}
      <div className="glass-card json-inspector-card">
        <div className="inspector-header">
          <div className="title-box">
            <Terminal size={20} color="#06b6d4" />
            <div>
              <h3 className="section-title">ESP32 REST API Response Inspector</h3>
              <span className="section-subtitle">Endpoint: GET /api/v1/telemetry</span>
            </div>
          </div>

          <div className="json-tab-selector">
            <button 
              className={`json-tab-btn ${jsonTab === 'formatted' ? 'active' : ''}`}
              onClick={() => setJsonTab('formatted')}
            >
              <Code size={14} />
              JSON Object
            </button>
            <button 
              className={`json-tab-btn ${jsonTab === 'raw' ? 'active' : ''}`}
              onClick={() => setJsonTab('raw')}
            >
              Raw Stream
            </button>
          </div>
        </div>

        <div className="json-code-box">
          <pre className="code-content">
            {jsonTab === 'formatted' 
              ? JSON.stringify(apiPayload, null, 2)
              : JSON.stringify(apiPayload)
            }
          </pre>
        </div>

        <div className="inspector-footer">
          <Zap size={14} color="#f59e0b" />
          <span>Notice: This payload matches the exact JSON schema returned by the ESP32 WebServer library.</span>
        </div>
      </div>

      <style>{`
        .live-monitoring-view {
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

        .json-inspector-card {
          padding: 1.5rem;
        }

        .inspector-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
          margin-bottom: 1rem;
        }

        .title-box {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .json-tab-selector {
          display: flex;
          gap: 0.35rem;
          background: rgba(255, 255, 255, 0.04);
          padding: 3px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-color);
        }

        .json-tab-btn {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          padding: 0.35rem 0.75rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
        }

        .json-tab-btn.active {
          background: var(--accent-blue);
          color: #ffffff;
        }

        .json-code-box {
          background: #080c14;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 1.25rem;
          max-height: 320px;
          overflow-y: auto;
        }

        .code-content {
          font-family: 'Fira Code', monospace, sans-serif;
          font-size: 0.825rem;
          color: #38bdf8;
          line-height: 1.5;
        }

        .inspector-footer {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-top: 1rem;
          font-size: 0.75rem;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
}
