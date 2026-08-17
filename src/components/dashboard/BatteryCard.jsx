import React from 'react';
import { BatteryCharging, AlertCircle, Zap, Shield } from 'lucide-react';

export default function BatteryCard({ batteryPercentage = null }) {
  // If battery percentage is null (default until ADC voltage divider is wired to ESP32 pin 34)
  const isConnected = batteryPercentage !== null;

  return (
    <div className="glass-card battery-card-container">
      <div className="card-header">
        <div className="battery-icon-bg">
          <BatteryCharging size={22} color="#f59e0b" />
        </div>
        <div>
          <h3 className="section-title">Battery & Power Monitor</h3>
          <span className="section-subtitle">ESP32 ADC Voltage Divider Interface</span>
        </div>
      </div>

      <div className="battery-content">
        {!isConnected ? (
          <div className="not-connected-box">
            <AlertCircle size={24} color="#94a3b8" />
            <div className="not-connected-text">
              <strong className="main-msg">Battery monitoring: Not connected</strong>
              <p className="sub-msg">
                Waiting for ESP32 ADC (Pin GPIO34) voltage divider resistor circuit setup.
              </p>
            </div>
          </div>
        ) : (
          <div className="connected-battery-box">
            <div className="battery-level-display">
              <span className="battery-pct">{batteryPercentage}%</span>
              <span className="battery-status-tag">Connected & Monitoring</span>
            </div>
            <div className="battery-bar-track">
              <div 
                className="battery-bar-fill" 
                style={{ width: `${batteryPercentage}%` }} 
              />
            </div>
          </div>
        )}

        <div className="adc-info-footer">
          <Zap size={14} color="#f59e0b" />
          <span>Ready to receive real LiPo battery voltage telemetry via REST API</span>
        </div>
      </div>

      <style>{`
        .battery-card-container {
          padding: 1.25rem;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .battery-icon-bg {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-sm);
          background: rgba(245, 158, 11, 0.12);
          border: 1px solid rgba(245, 158, 11, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .battery-content {
          margin-top: 1rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .not-connected-box {
          background: rgba(255, 255, 255, 0.03);
          border: 1px dashed var(--border-color);
          border-radius: var(--radius-sm);
          padding: 1rem;
          display: flex;
          align-items: center;
          gap: 0.875rem;
        }

        .not-connected-text {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .main-msg {
          font-size: 0.9rem;
          color: var(--text-primary);
          font-weight: 700;
        }

        .sub-msg {
          font-size: 0.725rem;
          color: var(--text-muted);
          line-height: 1.3;
        }

        .connected-battery-box {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .battery-level-display {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
        }

        .battery-pct {
          font-family: var(--font-family-title);
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--accent-amber);
        }

        .battery-status-tag {
          font-size: 0.75rem;
          color: var(--accent-emerald);
          font-weight: 600;
        }

        .battery-bar-track {
          width: 100%;
          height: 10px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 5px;
          overflow: hidden;
        }

        .battery-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #f59e0b, #10b981);
          border-radius: 5px;
          transition: width 0.5s ease;
        }

        .adc-info-footer {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.725rem;
          color: var(--text-muted);
          background: rgba(255, 255, 255, 0.02);
          padding: 0.4rem 0.6rem;
          border-radius: 4px;
          border: 1px solid var(--border-color);
        }
      `}</style>
    </div>
  );
}
