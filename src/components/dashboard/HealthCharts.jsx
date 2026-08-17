import React from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ReferenceLine 
} from 'recharts';
import { Activity, Thermometer, Heart } from 'lucide-react';

export default function HealthCharts({ history = [] }) {
  // Custom Recharts Tooltip for Temperature
  const TempTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-chart-tooltip">
          <span className="tooltip-time">{label}</span>
          <div className="tooltip-row">
            <span className="tooltip-dot cyan" />
            <span className="tooltip-lbl">Temp:</span>
            <strong className="tooltip-val cyan-text">{payload[0].value} °C</strong>
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom Recharts Tooltip for Heart Rate
  const HeartTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-chart-tooltip">
          <span className="tooltip-time">{label}</span>
          <div className="tooltip-row">
            <span className="tooltip-dot rose" />
            <span className="tooltip-lbl">Heart Rate:</span>
            <strong className="tooltip-val rose-text">{payload[0].value} BPM</strong>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="health-charts-container">
      <div className="charts-main-header">
        <div className="charts-title-group">
          <div className="charts-icon-bg">
            <Activity size={22} color="#10b981" />
          </div>
          <div>
            <h3 className="section-title">Live Health Monitoring</h3>
            <span className="section-subtitle">Real-Time Sensor Telemetry Stream (2-3s Interval)</span>
          </div>
        </div>

        <div className="live-stream-badge">
          <span className="status-dot pulse" style={{ width: 6, height: 6 }} />
          <span>Streaming Live</span>
        </div>
      </div>

      <div className="grid-2 charts-grid">
        {/* CHART 1: TEMPERATURE CHART */}
        <div className="glass-card chart-card">
          <div className="chart-card-header">
            <div className="chart-info">
              <Thermometer size={18} color="#06b6d4" />
              <h4 className="chart-title">Body Temperature (°C)</h4>
            </div>
            <span className="chart-tag">DS18B20 Sensor</span>
          </div>

          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="time" 
                  stroke="#64748b" 
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis 
                  domain={[25, 42]} 
                  stroke="#64748b" 
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                />
                <Tooltip content={<TempTooltip />} />
                {/* Pet normal baseline upper threshold line */}
                <ReferenceLine y={39.2} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: 'Upper Limit 39.2°C', fill: '#f43f5e', fontSize: 10 }} />
                <Area 
                  type="monotone" 
                  dataKey="temperature" 
                  stroke="#06b6d4" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#tempGradient)" 
                  isAnimationActive={true}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: HEART RATE CHART */}
        <div className="glass-card chart-card">
          <div className="chart-card-header">
            <div className="chart-info">
              <Heart size={18} color="#f43f5e" />
              <h4 className="chart-title">Heart Rate (BPM)</h4>
            </div>
            <span className="chart-tag">MAX30102 Sensor</span>
          </div>

          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="hrGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="time" 
                  stroke="#64748b" 
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis 
                  domain={[50, 160]} 
                  stroke="#64748b" 
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                />
                <Tooltip content={<HeartTooltip />} />
                <ReferenceLine y={130} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Elevated HR 130 BPM', fill: '#f59e0b', fontSize: 10 }} />
                <Area 
                  type="monotone" 
                  dataKey="heartRate" 
                  stroke="#f43f5e" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#hrGradient)" 
                  isAnimationActive={true}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <style>{`
        .health-charts-container {
          margin-bottom: 1.75rem;
        }

        .charts-main-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.25rem;
        }

        .charts-title-group {
          display: flex;
          align-items: center;
          gap: 0.875rem;
        }

        .charts-icon-bg {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-sm);
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .live-stream-badge {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: var(--accent-emerald);
          padding: 0.35rem 0.75rem;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 600;
        }

        .chart-card {
          padding: 1.25rem;
        }

        .chart-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1rem;
        }

        .chart-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .chart-title {
          font-size: 0.95rem;
          font-weight: 700;
        }

        .chart-tag {
          font-size: 0.7rem;
          color: var(--text-muted);
          background: rgba(255,255,255,0.05);
          padding: 2px 8px;
          border-radius: 4px;
          border: 1px solid var(--border-color);
        }

        .chart-wrapper {
          width: 100%;
        }

        .custom-chart-tooltip {
          background: rgba(15, 23, 42, 0.95);
          border: 1px solid var(--border-glow);
          padding: 8px 12px;
          border-radius: var(--radius-sm);
          box-shadow: 0 4px 20px rgba(0,0,0,0.5);
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .tooltip-time {
          font-size: 0.7rem;
          color: var(--text-muted);
          font-family: monospace;
        }

        .tooltip-row {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.8rem;
        }

        .tooltip-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .tooltip-dot.cyan { background: #06b6d4; }
        .tooltip-dot.rose { background: #f43f5e; }

        .tooltip-lbl {
          color: var(--text-secondary);
        }

        .cyan-text { color: #06b6d4; }
        .rose-text { color: #f43f5e; }
      `}</style>
    </div>
  );
}
