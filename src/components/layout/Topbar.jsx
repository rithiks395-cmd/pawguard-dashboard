import React from 'react';
import { RefreshCw, Menu, Wifi, ShieldCheck, Clock } from 'lucide-react';

export default function Topbar({ data, isRefreshing, onRefresh, onToggleMobileNav }) {
  const isOnline = data?.deviceOnline ?? true;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="mobile-toggle-btn" onClick={onToggleMobileNav} aria-label="Toggle Menu">
          <Menu size={22} />
        </button>

        <div className="topbar-title-group">
          <h1 className="topbar-title">PawGuard</h1>
          <span className="topbar-subtitle">Smart Pet Health & GPS Tracker</span>
        </div>
      </div>

      <div className="topbar-right">
        {/* Device ID Badge */}
        <div className="device-id-chip">
          <span className="device-id-text">{data?.deviceId || 'PAWGUARD-001'}</span>
        </div>

        {/* Device Status Badge */}
        <div className={`device-status-chip ${isOnline ? 'online' : 'offline'}`}>
          <span className={`status-dot ${isOnline ? 'pulse' : ''}`} />
          <span className="status-label">
            {isOnline ? 'ESP32 ONLINE' : 'ESP32 OFFLINE'}
          </span>
          <span className="wifi-signal-text">({data?.wifiRssi ?? -50} dBm)</span>
        </div>

        {/* Last Updated Time */}
        <div className="last-updated-box">
          <Clock size={15} className="clock-icon" />
          <span className="last-updated-label">Last updated:</span>
          <span className="last-updated-time">{data?.lastUpdated || 'Updating...'}</span>
        </div>

        {/* Manual Refresh Button */}
        <button 
          className="refresh-btn" 
          onClick={onRefresh} 
          disabled={isRefreshing}
          title="Refresh ESP32 Telemetry"
        >
          <RefreshCw size={16} className={isRefreshing ? 'spinning' : ''} />
          <span className="refresh-btn-text">Refresh</span>
        </button>
      </div>

      <style>{`
        .topbar {
          height: 70px;
          background: var(--bg-topbar);
          backdrop-filter: var(--glass-blur);
          -webkit-backdrop-filter: var(--glass-blur);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 1.75rem;
          position: sticky;
          top: 0;
          z-index: 30;
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .mobile-toggle-btn {
          display: none;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          padding: 0.5rem;
          border-radius: var(--radius-sm);
          cursor: pointer;
        }

        .topbar-title-group {
          display: flex;
          flex-direction: column;
        }

        .topbar-title {
          font-size: 1.25rem;
          font-weight: 800;
          line-height: 1.2;
          background: linear-gradient(135deg, #ffffff, var(--text-secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .topbar-subtitle {
          font-size: 0.725rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .device-id-chip {
          display: flex;
          align-items: center;
          padding: 0.35rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 800;
          font-family: monospace;
          background: rgba(59, 130, 246, 0.12);
          border: 1px solid rgba(59, 130, 246, 0.3);
          color: #3b82f6;
          letter-spacing: 0.05em;
        }

        .device-status-chip {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.4rem 0.85rem;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 600;
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #10b981;
        }

        .device-status-chip.offline {
          background: rgba(244, 63, 94, 0.12);
          border-color: rgba(244, 63, 94, 0.3);
          color: #f43f5e;
        }

        .wifi-signal-text {
          font-size: 0.7rem;
          opacity: 0.8;
          font-weight: 400;
        }

        .last-updated-box {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          background: rgba(255, 255, 255, 0.04);
          padding: 0.4rem 0.75rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-color);
          font-size: 0.775rem;
          color: var(--text-secondary);
        }

        .clock-icon {
          color: var(--accent-cyan);
        }

        .last-updated-label {
          color: var(--text-muted);
        }

        .last-updated-time {
          color: var(--text-primary);
          font-weight: 600;
          font-family: monospace;
        }

        .refresh-btn {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: rgba(59, 130, 246, 0.12);
          border: 1px solid rgba(59, 130, 246, 0.3);
          color: #3b82f6;
          padding: 0.45rem 0.85rem;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .refresh-btn:hover:not(:disabled) {
          background: rgba(59, 130, 246, 0.25);
          border-color: #3b82f6;
        }

        .refresh-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 992px) {
          .mobile-toggle-btn {
            display: flex;
          }
          .wifi-signal-text {
            display: none;
          }
        }

        @media (max-width: 640px) {
          .topbar {
            padding: 0 1rem;
          }
          .topbar-subtitle, .last-updated-label, .refresh-btn-text {
            display: none;
          }
        }
      `}</style>
    </header>
  );
}
