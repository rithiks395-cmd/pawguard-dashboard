import React from 'react';
import { ShieldAlert, Bell, CheckCircle2, AlertTriangle, Info, RefreshCw } from 'lucide-react';

export default function AlertsPanel({ alerts = [] }) {
  const hasWarning = alerts.some(a => a.type === 'warning');

  return (
    <div className="glass-card alerts-panel-container">
      <div className="alerts-panel-header">
        <div className="header-info">
          <div className={`alert-icon-bg ${hasWarning ? 'warning' : 'normal'}`}>
            {hasWarning ? (
              <AlertTriangle size={20} color="#f59e0b" />
            ) : (
              <ShieldAlert size={20} color="#10b981" />
            )}
          </div>
          <div>
            <h3 className="section-title">System Status & Alerts</h3>
            <span className="section-subtitle">Real-Time Wearable Event Log</span>
          </div>
        </div>
      </div>

      {/* Alert List */}
      <div className="alerts-list">
        {alerts.map((alert, index) => {
          const isWarning = alert.type === 'warning';
          return (
            <div key={alert.id || index} className={`alert-item ${isWarning ? 'alert-warning' : 'alert-normal'}`}>
              <div className="alert-item-icon">
                {isWarning ? (
                  <AlertTriangle size={18} color="#f43f5e" />
                ) : (
                  <CheckCircle2 size={18} color="#10b981" />
                )}
              </div>
              
              <div className="alert-item-content">
                <div className="alert-item-title-row">
                  <div className="title-badge-group">
                    <span className="alert-item-title">{alert.title}</span>
                    <span className={`badge ${isWarning ? 'badge-rose' : 'badge-emerald'}`} style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
                      {isWarning ? 'WARNING' : 'NORMAL'}
                    </span>
                  </div>
                  <span className="alert-item-time">{alert.timestamp}</span>
                </div>
                <p className="alert-item-msg">{alert.message}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Required Disclaimer Banner */}
      <div className="medical-disclaimer-box">
        <Info size={16} color="#06b6d4" className="info-icon" />
        <span className="disclaimer-text">
          <strong>Notice:</strong> Monitoring indicator only — not a medical device. Always consult a certified veterinarian for clinical diagnostic evaluation.
        </span>
      </div>

      <style>{`
        .alerts-panel-container {
          padding: 1.5rem;
          margin-bottom: 1.75rem;
        }

        .alerts-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
          margin-bottom: 1.25rem;
        }

        .header-info {
          display: flex;
          align-items: center;
          gap: 0.875rem;
        }

        .alert-icon-bg {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .alert-icon-bg.normal {
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        .alert-icon-bg.warning {
          background: rgba(245, 158, 11, 0.12);
          border: 1px solid rgba(245, 158, 11, 0.3);
        }

        .reset-alert-btn {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: rgba(245, 158, 11, 0.15);
          border: 1px solid rgba(245, 158, 11, 0.3);
          color: var(--accent-amber);
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.4rem 0.75rem;
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .reset-alert-btn:hover {
          background: rgba(245, 158, 11, 0.25);
        }

        .alerts-list {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.875rem;
          margin-bottom: 1.25rem;
        }

        .alert-item {
          display: flex;
          gap: 0.75rem;
          padding: 0.875rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-color);
          background: rgba(255, 255, 255, 0.02);
          transition: var(--transition-fast);
        }

        .alert-item.alert-warning {
          background: rgba(244, 63, 94, 0.08);
          border-color: rgba(244, 63, 94, 0.3);
        }

        .alert-item-content {
          flex: 1;
        }

        .alert-item-title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.25rem;
        }

        .title-badge-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .alert-item-title {
          font-weight: 700;
          font-size: 0.85rem;
          color: var(--text-primary);
        }

        .alert-item-time {
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        .alert-item-msg {
          font-size: 0.775rem;
          color: var(--text-secondary);
          line-height: 1.35;
        }

        .medical-disclaimer-box {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          background: rgba(6, 182, 212, 0.06);
          border: 1px solid rgba(6, 182, 212, 0.2);
          padding: 0.75rem 1rem;
          border-radius: var(--radius-sm);
        }

        .info-icon {
          flex-shrink: 0;
        }

        .disclaimer-text {
          font-size: 0.775rem;
          color: var(--text-secondary);
        }

        .disclaimer-text strong {
          color: var(--accent-cyan);
        }

        @media (max-width: 768px) {
          .alerts-list {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
