import React from 'react';
import { 
  Thermometer, 
  Heart, 
  MapPin, 
  Wifi, 
  ExternalLink, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle,
  Radio,
  Navigation
} from 'lucide-react';
import HeartPulse from './HeartPulse';
import { getGoogleMapsUrl } from '../../services/petDataService';

export default function SensorCardGrid({ data }) {
  const tempVal = (data?.temperature !== null && data?.temperature !== undefined) 
    ? `${parseFloat(data.temperature).toFixed(2)} °C` 
    : "Waiting for temp...";
  const tempStatus = data?.temperatureStatus || "NORMAL";
  
  const hrVal = (data?.heartRate !== null && data?.heartRate !== undefined && Number(data.heartRate) > 0) 
    ? `${data.heartRate} BPM` 
    : "Waiting for heart rate";
  const hrStatus = data?.heartRateStatus || "NORMAL";

  const hasGps = (data?.gpsFixed === true) && 
                 (data?.latitude !== null && data?.latitude !== undefined) && 
                 (data?.longitude !== null && data?.longitude !== undefined);
  const latVal = hasGps ? parseFloat(data.latitude).toFixed(6) : "Waiting for GPS fix...";
  const lngVal = hasGps ? parseFloat(data.longitude).toFixed(6) : "Waiting for GPS fix...";
  
  const gpsStatus = data?.gpsFixed ? "GPS FIXED" : "GPS SEARCHING";
  const mapsUrl = hasGps ? getGoogleMapsUrl(data.latitude, data.longitude) : "https://www.google.com/maps";

  const isOnline = data?.deviceOnline ?? false;
  const wifiConnected = (data?.wifiConnected ?? false) && isOnline;

  return (
    <div className="grid-4 sensor-cards-grid">
      {/* 1. TEMPERATURE CARD */}
      <div className="glass-card sensor-card temp-card">
        <div className="card-header">
          <div className="sensor-icon-wrapper temp-icon-bg">
            <Thermometer size={22} color="#06b6d4" />
          </div>
          <div className="card-title-group">
            <span className="card-label">TEMPERATURE</span>
            <span className={`badge ${tempStatus === 'NORMAL' ? 'badge-emerald' : 'badge-rose'}`}>
              {tempStatus === 'NORMAL' ? (
                <>
                  <CheckCircle2 size={12} />
                  NORMAL
                </>
              ) : (
                <>
                  <AlertTriangle size={12} />
                  WARNING
                </>
              )}
            </span>
          </div>
        </div>

        <div className="card-body">
          <div className="sensor-value temp-value">{tempVal}</div>
          <div className="sensor-sub-info">
            <TrendingUp size={14} color="#10b981" />
            <span className="trend-text">DS18B20 Sensor • Live Stream</span>
          </div>
        </div>
      </div>

      {/* 2. HEART RATE CARD */}
      <div className="glass-card sensor-card hr-card">
        <div className="card-header">
          <div className="sensor-icon-wrapper hr-icon-bg">
            <Heart size={22} color="#f43f5e" className="pulse-heart" />
          </div>
          <div className="card-title-group">
            <span className="card-label">HEART RATE</span>
            <span className={`badge ${hrStatus === 'NORMAL' ? 'badge-emerald' : 'badge-amber'}`}>
              {hrStatus === 'NORMAL' ? (
                <>
                  <CheckCircle2 size={12} />
                  NORMAL
                </>
              ) : (
                <>
                  <AlertTriangle size={12} />
                  ELEVATED
                </>
              )}
            </span>
          </div>
        </div>

        <div className="card-body">
          <div className="sensor-value hr-value">{hrVal}</div>
          <HeartPulse bpm={data?.heartRate || 0} />
        </div>
      </div>

      {/* 3. GPS LOCATION CARD */}
      <div className="glass-card sensor-card gps-card">
        <div className="card-header">
          <div className="sensor-icon-wrapper gps-icon-bg">
            <MapPin size={22} color="#3b82f6" />
          </div>
          <div className="card-title-group">
            <span className="card-label">GPS LOCATION</span>
            <span className={`badge ${data?.gpsFixed ? 'badge-emerald' : 'badge-amber'}`}>
              <Navigation size={12} />
              {gpsStatus}
            </span>
          </div>
        </div>

        <div className="card-body">
          <div className="coordinates-box">
            <div className="coord-row">
              <span className="coord-lbl">Latitude:</span>
              <span className="coord-val">{latVal}</span>
            </div>
            <div className="coord-row">
              <span className="coord-lbl">Longitude:</span>
              <span className="coord-val">{lngVal}</span>
            </div>
            <div className="coord-row">
              <span className="coord-lbl">Satellites:</span>
              <span className="coord-val sat-val">{data?.satellites ?? 0} Active</span>
            </div>
          </div>

          <a 
            href={mapsUrl} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn-primary maps-btn"
          >
            <span>OPEN IN GOOGLE MAPS</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* 4. WI-FI CARD */}
      <div className="glass-card sensor-card wifi-card">
        <div className="card-header">
          <div className="sensor-icon-wrapper wifi-icon-bg">
            <Wifi size={22} color="#8b5cf6" />
          </div>
          <div className="card-title-group">
            <span className="card-label">WI-FI CONNECTION</span>
            <span className={`badge ${wifiConnected ? 'badge-emerald' : 'badge-rose'}`}>
              <span className={`status-dot ${wifiConnected ? 'pulse' : ''}`} style={{ width: 6, height: 6 }} />
              {wifiConnected ? 'CONNECTED' : 'DISCONNECTED'}
            </span>
          </div>
        </div>

        <div className="card-body">
          <div className="status-item-list">
            <div className="status-item">
              <span className="status-item-label">Status:</span>
              <span className={`status-item-val ${wifiConnected ? 'online-text' : 'offline-text'}`}>
                {wifiConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-item-label">Network SSID:</span>
              <span className="status-item-val highlight-text">
                {data?.wifiSSID || 'PawGuard_Home_5G'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-item-label">Signal Strength:</span>
              <span className="status-item-val strong-text">
                {data?.wifiSignal || 'Strong'} ({data?.wifiRssi || -58} dBm)
              </span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .sensor-cards-grid {
          margin-bottom: 1.75rem;
        }

        .sensor-card {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 190px;
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          margin-bottom: 1rem;
        }

        .sensor-icon-wrapper {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .temp-icon-bg {
          background: rgba(6, 182, 212, 0.12);
          border: 1px solid rgba(6, 182, 212, 0.25);
        }

        .hr-icon-bg {
          background: rgba(244, 63, 94, 0.12);
          border: 1px solid rgba(244, 63, 94, 0.25);
        }

        .gps-icon-bg {
          background: rgba(59, 130, 246, 0.12);
          border: 1px solid rgba(59, 130, 246, 0.25);
        }

        .device-icon-bg {
          background: rgba(139, 92, 246, 0.12);
          border: 1px solid rgba(139, 92, 246, 0.25);
        }

        .pulse-heart {
          animation: heart-beat 1.2s infinite ease-in-out;
        }

        @keyframes heart-beat {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }

        .card-title-group {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .card-label {
          font-size: 0.725rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: var(--text-muted);
        }

        .sensor-value {
          font-family: var(--font-family-title);
          font-size: 1.85rem;
          font-weight: 800;
          line-height: 1.1;
          color: var(--text-primary);
        }

        .temp-value {
          color: var(--accent-cyan);
        }

        .hr-value {
          color: var(--accent-rose);
        }

        .sensor-sub-info {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          margin-top: 0.6rem;
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .coordinates-box {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 0.5rem 0.75rem;
          margin-bottom: 0.75rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .coord-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.775rem;
        }

        .coord-lbl {
          color: var(--text-muted);
        }

        .coord-val {
          font-family: monospace;
          font-weight: 600;
          color: var(--accent-blue);
        }

        .maps-btn {
          width: 100%;
          font-size: 0.75rem;
          padding: 0.5rem 0.75rem;
          letter-spacing: 0.03em;
        }

        .status-item-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          padding: 0.75rem;
          border-radius: var(--radius-sm);
        }

        .status-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
        }

        .status-item-label {
          color: var(--text-muted);
          font-weight: 500;
        }

        .status-item-val {
          font-weight: 700;
        }

        .online-text {
          color: var(--accent-emerald);
        }

        .highlight-text {
          color: var(--accent-blue);
        }

        .strong-text {
          color: var(--accent-purple);
        }
      `}</style>
    </div>
  );
}
