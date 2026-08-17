import React from 'react';
import { History, Download, Calendar, Thermometer, Heart, MapPin } from 'lucide-react';

export default function HealthHistoryView({ history = [] }) {
  // Compute summary stats from real data ONLY (ignoring null and <=0 heart rates)
  const validTemps = history.map(h => h.temperature).filter(t => t !== null && t !== undefined);
  const validHrs = history.map(h => h.heartRate).filter(h => h !== null && h !== undefined && h > 0);

  const avgTemp = validTemps.length ? (validTemps.reduce((a, b) => a + b, 0) / validTemps.length).toFixed(2) + " °C" : "Waiting...";
  const maxTemp = validTemps.length ? Math.max(...validTemps).toFixed(2) + " °C" : "Waiting...";
  
  const avgHr = validHrs.length ? Math.round(validHrs.reduce((a, b) => a + b, 0) / validHrs.length) + " BPM" : "Waiting...";
  const maxHr = validHrs.length ? Math.max(...validHrs) + " BPM" : "Waiting...";

  const handleExportCsv = () => {
    if (!history.length) return;
    const csvRows = [
      ['Timestamp', 'Temperature (°C)', 'Heart Rate (BPM)', 'Latitude', 'Longitude'],
      ...history.map(row => [
        row.time, 
        (row.temperature !== null && row.temperature !== undefined) ? `${row.temperature} °C` : 'Waiting...',
        (row.heartRate !== null && row.heartRate !== undefined && row.heartRate > 0) ? `${row.heartRate} BPM` : 'Waiting...',
        (row.lat !== null && row.lat !== undefined) ? row.lat.toFixed(6) : 'Waiting for GPS...',
        (row.lng !== null && row.lng !== undefined) ? row.lng.toFixed(6) : 'Waiting for GPS...'
      ])
    ];
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "pawguard_telemetry_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="health-history-view">
      <div className="view-header">
        <div>
          <h2 className="view-title">Health Telemetry History</h2>
          <p className="view-subtitle">Historical sensor readings & summary analytics</p>
        </div>

        <button className="btn-primary" onClick={handleExportCsv} disabled={!history.length}>
          <Download size={16} />
          <span>Export History CSV</span>
        </button>
      </div>

      {history.length < 2 && (
        <div className="medical-disclaimer-box" style={{ background: 'rgba(59, 130, 246, 0.08)', borderColor: 'rgba(59, 130, 246, 0.3)' }}>
          <Calendar size={16} color="#3b82f6" />
          <span className="disclaimer-text" style={{ color: '#93c5fd' }}>
            <strong>Collecting History:</strong> {history.length === 0 ? "Waiting for live ESP32 telemetry stream to record data points..." : `1 data point recorded so far. Collecting live readings every 2.5s.`}
          </span>
        </div>
      )}

      {/* Summary Averages Cards */}
      <div className="grid-4 summary-cards">
        <div className="glass-card stat-card">
          <span className="lbl">AVERAGE TEMPERATURE</span>
          <strong className="val cyan">{avgTemp}</strong>
          <span className="sub">Real DS18B20 Average</span>
        </div>

        <div className="glass-card stat-card">
          <span className="lbl">PEAK TEMPERATURE</span>
          <strong className="val cyan">{maxTemp}</strong>
          <span className="sub">Real DS18B20 Maximum</span>
        </div>

        <div className="glass-card stat-card">
          <span className="lbl">AVERAGE HEART RATE</span>
          <strong className="val rose">{avgHr}</strong>
          <span className="sub">Real MAX30102 Average</span>
        </div>

        <div className="glass-card stat-card">
          <span className="lbl">PEAK HEART RATE</span>
          <strong className="val rose">{maxHr}</strong>
          <span className="sub">Real MAX30102 Maximum</span>
        </div>
      </div>

      {/* History Log Table */}
      <div className="glass-card history-table-card">
        <div className="table-header">
          <History size={18} color="#3b82f6" />
          <h3 className="section-title">Telemetry Audit Logs ({history.length} Data Points)</h3>
        </div>

        <div className="table-wrapper">
          {history.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              No history records accumulated yet. Waiting for live ESP32 readings...
            </div>
          ) : (
            <table className="history-table">
              <thead>
                <tr>
                  <th>TIMESTAMP</th>
                  <th>TEMPERATURE</th>
                  <th>HEART RATE</th>
                  <th>LATITUDE</th>
                  <th>LONGITUDE</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item, index) => (
                  <tr key={index}>
                    <td className="time-col">{item.time}</td>
                    <td className="cyan-col">
                      <Thermometer size={13} style={{ display: 'inline', marginRight: 4 }} />
                      {item.temperature !== null && item.temperature !== undefined ? `${item.temperature} °C` : 'Waiting...'}
                    </td>
                    <td className="rose-col">
                      <Heart size={13} style={{ display: 'inline', marginRight: 4 }} />
                      {item.heartRate !== null && item.heartRate !== undefined && item.heartRate > 0 ? `${item.heartRate} BPM` : 'Waiting...'}
                    </td>
                    <td className="code-col">{item.lat !== null && item.lat !== undefined ? item.lat.toFixed(6) : 'Waiting for GPS...'}</td>
                    <td className="code-col">{item.lng !== null && item.lng !== undefined ? item.lng.toFixed(6) : 'Waiting for GPS...'}</td>
                    <td>
                      <span className="badge badge-emerald">RECORDED</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <style>{`
        .health-history-view {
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

        .summary-cards .stat-card {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .lbl {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 0.05em;
        }

        .val {
          font-size: 1.65rem;
          font-weight: 800;
        }

        .val.cyan { color: var(--accent-cyan); }
        .val.rose { color: var(--accent-rose); }

        .sub {
          font-size: 0.725rem;
          color: var(--text-muted);
        }

        .history-table-card {
          padding: 1.25rem;
        }

        .table-header {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          margin-bottom: 1rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid var(--border-color);
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .history-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .history-table th {
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 0.06em;
          padding: 0.75rem 1rem;
          border-bottom: 1px solid var(--border-color);
          background: rgba(255, 255, 255, 0.02);
        }

        .history-table td {
          padding: 0.75rem 1rem;
          font-size: 0.825rem;
          border-bottom: 1px solid var(--border-color);
        }

        .time-col {
          font-family: monospace;
          color: var(--text-secondary);
        }

        .cyan-col { color: var(--accent-cyan); font-weight: 600; }
        .rose-col { color: var(--accent-rose); font-weight: 600; }
        .code-col { font-family: monospace; color: var(--accent-blue); }
      `}</style>
    </div>
  );
}
