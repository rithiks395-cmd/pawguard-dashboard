import React from 'react';
import { Cpu, Wifi, CheckCircle2, ShieldCheck, HardDrive, Radio } from 'lucide-react';

export default function DeviceInfoCard({ hardware, deviceOnline = true }) {
  return (
    <div className="glass-card device-info-container">
      <div className="card-header">
        <div className="info-icon-bg">
          <Cpu size={22} color="#8b5cf6" />
        </div>
        <div>
          <h3 className="section-title">Device Specifications</h3>
          <span className="section-subtitle">ESP32 Wearable Telemetry Node</span>
        </div>
      </div>

      <div className="specs-grid">
        <div className="spec-item">
          <span className="spec-lbl">Device</span>
          <strong className="spec-val highlight-purple">PawGuard ESP32</strong>
        </div>

        <div className="spec-item">
          <span className="spec-lbl">Microcontroller</span>
          <strong className="spec-val">{hardware?.chip || "ESP32-WROOM-32"}</strong>
        </div>

        <div className="spec-item full-width">
          <span className="spec-lbl">Sensors Attached</span>
          <div className="sensors-chips">
            <span className="sensor-tag">
              <span className="tag-dot cyan" />
              DS18B20 Temperature
            </span>
            <span className="sensor-tag">
              <span className="tag-dot rose" />
              MAX30102 Heart Rate
            </span>
            <span className="sensor-tag">
              <span className="tag-dot blue" />
              GPS6MV2 / NEO-6M GPS
            </span>
          </div>
        </div>

        <div className="spec-item">
          <span className="spec-lbl">Connection</span>
          <strong className="spec-val wifi-conn">
            <Wifi size={14} style={{ display: 'inline', marginRight: 4 }} />
            Wi-Fi (IEEE 802.11 b/g/n)
          </strong>
        </div>

        <div className="spec-item">
          <span className="spec-lbl">Hardware Status</span>
          <span className="badge badge-emerald">
            <CheckCircle2 size={12} />
            {deviceOnline ? 'Online' : 'Offline'}
          </span>
        </div>

        <div className="spec-item">
          <span className="spec-lbl">Firmware Version</span>
          <span className="firmware-tag">v1.4.2-release</span>
        </div>
      </div>

      <style>{`
        .device-info-container {
          padding: 1.25rem;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .info-icon-bg {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-sm);
          background: rgba(139, 92, 246, 0.12);
          border: 1px solid rgba(139, 92, 246, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .specs-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.875rem;
          margin-top: 1rem;
        }

        .spec-item {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          padding: 0.625rem 0.75rem;
          border-radius: var(--radius-sm);
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .spec-item.full-width {
          grid-column: span 2;
        }

        .spec-lbl {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .spec-val {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .highlight-purple {
          color: var(--accent-purple);
          font-size: 0.95rem;
        }

        .wifi-conn {
          color: var(--accent-blue);
        }

        .sensors-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
          margin-top: 0.25rem;
        }

        .sensor-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.725rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
          padding: 3px 8px;
          border-radius: 4px;
          color: var(--text-secondary);
        }

        .tag-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }
        .tag-dot.cyan { background: #06b6d4; }
        .tag-dot.rose { background: #f43f5e; }
        .tag-dot.blue { background: #3b82f6; }

        .firmware-tag {
          font-family: monospace;
          font-size: 0.775rem;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  );
}
