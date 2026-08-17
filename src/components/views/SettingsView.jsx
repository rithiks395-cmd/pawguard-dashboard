import React, { useState } from 'react';
import { Settings, Save, ShieldCheck, Dog, Bell, Sliders } from 'lucide-react';

export default function SettingsView() {
  const [saved, setSaved] = useState(false);
  const [petName, setPetName] = useState('Buddy');
  const [breed, setBreed] = useState('Golden Retriever');
  const [tempMax, setTempMax] = useState('39.2');
  const [hrMax, setHrMax] = useState('130');
  const [refreshRate, setRefreshRate] = useState('2500');

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="settings-view">
      <div className="view-header">
        <div>
          <h2 className="view-title">Dashboard & Device Settings</h2>
          <p className="view-subtitle">Customize pet thresholds, refresh frequency & telemetry parameters</p>
        </div>

        {saved && (
          <div className="badge badge-emerald">
            <ShieldCheck size={14} />
            Settings Saved Successfully!
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="settings-form-grid">
        {/* PET PROFILE CARD */}
        <div className="glass-card settings-card">
          <div className="card-header">
            <Dog size={20} color="#3b82f6" />
            <h3 className="section-title">Pet Profile</h3>
          </div>

          <div className="input-group">
            <label className="input-lbl">Pet Name</label>
            <input 
              type="text" 
              className="text-input" 
              value={petName} 
              onChange={e => setPetName(e.target.value)} 
            />
          </div>

          <div className="input-group">
            <label className="input-lbl">Breed / Species</label>
            <input 
              type="text" 
              className="text-input" 
              value={breed} 
              onChange={e => setBreed(e.target.value)} 
            />
          </div>
        </div>

        {/* THRESHOLDS CARD */}
        <div className="glass-card settings-card">
          <div className="card-header">
            <Sliders size={20} color="#f43f5e" />
            <h3 className="section-title">Alert Thresholds</h3>
          </div>

          <div className="input-group">
            <label className="input-lbl">Max Temperature Threshold (°C)</label>
            <input 
              type="number" 
              step="0.1" 
              className="text-input" 
              value={tempMax} 
              onChange={e => setTempMax(e.target.value)} 
            />
          </div>

          <div className="input-group">
            <label className="input-lbl">Max Heart Rate Threshold (BPM)</label>
            <input 
              type="number" 
              className="text-input" 
              value={hrMax} 
              onChange={e => setHrMax(e.target.value)} 
            />
          </div>
        </div>

        {/* TELEMETRY FREQUENCY */}
        <div className="glass-card settings-card full-width">
          <div className="card-header">
            <Bell size={20} color="#f59e0b" />
            <h3 className="section-title">Poll Frequency</h3>
          </div>

          <div className="input-group">
            <label className="input-lbl">Telemetry Polling Interval</label>
            <select 
              className="select-input" 
              value={refreshRate} 
              onChange={e => setRefreshRate(e.target.value)}
            >
              <option value="1000">1000ms (High Speed)</option>
              <option value="2500">2500ms (Recommended Default)</option>
              <option value="5000">5000ms (Power Saver)</option>
            </select>
          </div>

          <button type="submit" className="btn-primary save-btn">
            <Save size={16} />
            <span>Save Configuration Settings</span>
          </button>
        </div>
      </form>

      <style>{`
        .settings-view {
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

        .settings-form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.25rem;
        }

        .settings-card {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .settings-card.full-width {
          grid-column: span 2;
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid var(--border-color);
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .input-lbl {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .text-input, .select-input {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 0.625rem;
          color: var(--text-primary);
          font-family: var(--font-family-body);
          font-size: 0.875rem;
          outline: none;
        }

        .text-input:focus, .select-input:focus {
          border-color: var(--accent-blue);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
        }

        .save-btn {
          margin-top: 0.5rem;
          align-self: flex-start;
        }

        @media (max-width: 768px) {
          .settings-form-grid {
            grid-template-columns: 1fr;
          }
          .settings-card.full-width {
            grid-column: span 1;
          }
        }
      `}</style>
    </div>
  );
}
