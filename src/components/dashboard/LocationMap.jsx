import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Satellite, 
  Compass, 
  ExternalLink, 
  Navigation, 
  Clock, 
  Radio, 
  Layers,
  Map
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { getGoogleMapsUrl } from '../../services/petDataService';

// Helper component to smoothly center Leaflet map on dynamic GPS update
function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

// React Error Boundary to catch any Leaflet or DOM canvas errors gracefully
class SafeLeafletMap extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.warn("Leaflet Map Warning:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function LocationMap({ data }) {
  const [mapMode, setMapMode] = useState('leaflet'); // 'leaflet' | 'radar'
  
  const rawLat = data?.latitude;
  const rawLng = data?.longitude;
  const hasGps = (data?.gpsFixed === true) && (rawLat !== null && rawLat !== undefined) && (rawLng !== null && rawLng !== undefined);
  
  const latDisplay = hasGps ? parseFloat(rawLat).toFixed(6) : "Waiting for GPS fix...";
  const lngDisplay = hasGps ? parseFloat(rawLng).toFixed(6) : "Waiting for GPS fix...";
  
  const lat = hasGps ? parseFloat(rawLat) : 10.996017;
  const lng = hasGps ? parseFloat(rawLng) : 76.999963;

  const satellites = data?.satellites ?? 0;
  const hdop = data?.hdop || 1.2;
  const lastUpdated = data?.lastUpdated || 'Just now';
  const mapsUrl = hasGps ? getGoogleMapsUrl(lat, lng) : "https://www.google.com/maps";

  const position = [lat, lng];

  const customPetIcon = React.useMemo(() => {
    try {
      const LeafletObj = (L && typeof L.divIcon === 'function') 
        ? L 
        : (L && L.default && typeof L.default.divIcon === 'function' ? L.default : null);
      if (LeafletObj && LeafletObj.divIcon) {
        return LeafletObj.divIcon({
          className: 'custom-leaflet-pet-marker',
          html: `<div style="
            background: linear-gradient(135deg, #3b82f6, #06b6d4);
            border: 3px solid #ffffff;
            border-radius: 50%;
            width: 42px;
            height: 42px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            box-shadow: 0 6px 18px rgba(6, 182, 212, 0.7);
            cursor: pointer;
          ">🐶</div>`,
          iconSize: [42, 42],
          iconAnchor: [21, 21]
        });
      }
    } catch (err) {
      console.warn("Leaflet divIcon creation skipped:", err);
    }
    return null;
  }, []);

  return (
    <div className="glass-card location-section-container">
      {/* Header Bar */}
      <div className="location-section-header">
        <div className="header-title-box">
          <div className="map-icon-bg">
            <Compass size={22} color="#3b82f6" />
          </div>
          <div>
            <h3 className="section-title">Live Pet Location Tracker</h3>
            <span className="section-subtitle">Real-Time NEO-6M GPS Wearable Feed</span>
          </div>
        </div>

        <div className="header-badges-box">
          <div className="map-toggle-group">
            <button 
              className={`toggle-mode-btn ${mapMode === 'leaflet' ? 'active' : ''}`}
              onClick={() => setMapMode('leaflet')}
              title="OpenStreetMap Interactive Mode"
            >
              <Map size={13} />
              <span>Interactive Map</span>
            </button>
            <button 
              className={`toggle-mode-btn ${mapMode === 'radar' ? 'active' : ''}`}
              onClick={() => setMapMode('radar')}
              title="IoT Telemetry Radar HUD"
            >
              <Layers size={13} />
              <span>Radar HUD</span>
            </button>
          </div>

          <span className={`badge ${data?.gpsFixed ? 'badge-emerald' : 'badge-amber'}`}>
            <span className={`status-dot ${data?.gpsFixed ? 'pulse' : ''}`} style={{ width: 6, height: 6, backgroundColor: data?.gpsFixed ? '#10b981' : '#f59e0b' }} />
            {data?.gpsFixed ? 'GPS FIXED' : 'GPS SEARCHING'}
          </span>
          <span className="badge badge-blue">
            <Satellite size={13} />
            {satellites} Satellites Connected
          </span>
        </div>
      </div>

      {/* Map Content Body */}
      <div className="map-body-wrapper">
        {mapMode === 'leaflet' ? (
          /* Real OpenStreetMap Interactive Leaflet Container */
          <div className="visual-map-canvas leaflet-container-box">
            <SafeLeafletMap fallback={
              <div className="gps-marker-container">
                <div className="pulse-ring-lg" />
                <div className="pulse-ring-md" />
                <div className="marker-pin">
                  <span className="pet-emoji">🐶</span>
                  <div className="pin-tooltip">
                    <strong>Buddy's Location</strong>
                    <span>{lat.toFixed(6)}, {lng.toFixed(6)}</span>
                  </div>
                </div>
              </div>
            }>
              <MapContainer 
                center={position} 
                zoom={16} 
                scrollWheelZoom={true}
                style={{ width: '100%', height: '100%', borderRadius: 'var(--radius-md)' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <RecenterMap center={position} />
                {customPetIcon ? (
                  <Marker position={position} icon={customPetIcon}>
                    <Popup>
                      <div style={{ textAlign: 'center' }}>
                        <strong style={{ fontSize: '14px', color: '#0f172a' }}>🐶 Buddy's Live Location</strong><br />
                        <span style={{ fontSize: '12px', color: '#3b82f6', fontFamily: 'monospace' }}>
                          {lat.toFixed(6)}, {lng.toFixed(6)}
                        </span>
                      </div>
                    </Popup>
                  </Marker>
                ) : (
                  <Marker position={position}>
                    <Popup>
                      <div style={{ textAlign: 'center' }}>
                        <strong style={{ fontSize: '14px', color: '#0f172a' }}>🐶 Buddy's Live Location</strong><br />
                        <span style={{ fontSize: '12px', color: '#3b82f6', fontFamily: 'monospace' }}>
                          {lat.toFixed(6)}, {lng.toFixed(6)}
                        </span>
                      </div>
                    </Popup>
                  </Marker>
                )}
              </MapContainer>
            </SafeLeafletMap>

            {/* Map Controls Watermark Overlay */}
            <div className="map-overlay-card">
              <div className="map-stat-row">
                <span className="stat-icon-wrapper"><Satellite size={14} color="#06b6d4" /></span>
                <div>
                  <span className="stat-label">Active Satellites</span>
                  <strong className="stat-value">{satellites} Birds</strong>
                </div>
              </div>
              <div className="map-stat-row">
                <span className="stat-icon-wrapper"><Navigation size={14} color="#10b981" /></span>
                <div>
                  <span className="stat-label">Accuracy (HDOP)</span>
                  <strong className="stat-value">{hdop} meters</strong>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Visual Map Canvas / Interface Display (Radar HUD) */
          <div className="visual-map-canvas">
            {/* Tile Grid overlay */}
            <div className="grid-overlay" />
            
            {/* Animated GPS Target Pulse Pin Marker */}
            <div className="gps-marker-container">
              <div className="pulse-ring-lg" />
              <div className="pulse-ring-md" />
              <div className="marker-pin">
                <span className="pet-emoji">🐶</span>
                <div className="pin-tooltip">
                  <strong>Buddy's Location</strong>
                  <span>{lat.toFixed(6)}, {lng.toFixed(6)}</span>
                </div>
              </div>
            </div>

            {/* Map Controls Watermark Overlay */}
            <div className="map-overlay-card">
              <div className="map-stat-row">
                <span className="stat-icon-wrapper"><Satellite size={14} color="#06b6d4" /></span>
                <div>
                  <span className="stat-label">Active Satellites</span>
                  <strong className="stat-value">{satellites} Birds</strong>
                </div>
              </div>
              <div className="map-stat-row">
                <span className="stat-icon-wrapper"><Navigation size={14} color="#10b981" /></span>
                <div>
                  <span className="stat-label">Accuracy (HDOP)</span>
                  <strong className="stat-value">{hdop} meters</strong>
                </div>
              </div>
              <div className="map-stat-row">
                <span className="stat-icon-wrapper"><Clock size={14} color="#f59e0b" /></span>
                <div>
                  <span className="stat-label">Last Ping</span>
                  <strong className="stat-value">{lastUpdated}</strong>
                </div>
              </div>
            </div>

            {/* Map Layer Mode Indicator */}
            <div className="map-mode-tag">
              <Layers size={13} color="#94a3b8" />
              <span>Hybrid Telemetry View</span>
            </div>
          </div>
        )}

        {/* Location Metadata Sidebar */}
        <div className="location-info-panel">
          <h4 className="panel-heading">GPS METRICS SUMMARY</h4>
          
          <div className="metrics-list">
            <div className="metric-box">
              <span className="metric-lbl">CURRENT LATITUDE</span>
              <span className="metric-val">{latDisplay}</span>
            </div>

            <div className="metric-box">
              <span className="metric-lbl">CURRENT LONGITUDE</span>
              <span className="metric-val">{lngDisplay}</span>
            </div>

            <div className="metric-box">
              <span className="metric-lbl">GPS LOCK STATUS</span>
              <span className="metric-status-val">
                <span className={`status-dot ${data?.gpsFixed ? 'pulse' : ''}`} style={{ width: 6, height: 6, backgroundColor: data?.gpsFixed ? '#10b981' : '#f59e0b' }} />
                {data?.gpsFixed ? 'FIXED (3D Lock)' : 'SEARCHING'}
              </span>
            </div>

            <div className="metric-box">
              <span className="metric-lbl">COLLAR HARDWARE</span>
              <span className="metric-hw-val">GPS6MV2 / NEO-6M Micro</span>
            </div>
          </div>

          {/* Action Button */}
          <a 
            href={mapsUrl} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn-primary open-gmaps-btn"
          >
            <span>Open Location in Google Maps</span>
            <ExternalLink size={16} />
          </a>
        </div>
      </div>

      <style>{`
        .location-section-container {
          padding: 1.5rem;
          margin-bottom: 1.75rem;
        }

        .location-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--border-color);
          margin-bottom: 1.25rem;
        }

        .header-title-box {
          display: flex;
          align-items: center;
          gap: 0.875rem;
        }

        .map-icon-bg {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-sm);
          background: rgba(59, 130, 246, 0.12);
          border: 1px solid rgba(59, 130, 246, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .section-title {
          font-size: 1.15rem;
          font-weight: 700;
        }

        .section-subtitle {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .header-badges-box {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .map-toggle-group {
          display: flex;
          background: rgba(255, 255, 255, 0.05);
          padding: 3px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-color);
          margin-right: 0.5rem;
        }

        .toggle-mode-btn {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          padding: 0.3rem 0.65rem;
          border-radius: 4px;
          font-size: 0.725rem;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .toggle-mode-btn.active {
          background: var(--accent-blue);
          color: #ffffff;
        }

        .leaflet-container-box {
          min-height: 320px;
          z-index: 1;
        }

        .map-body-wrapper {
          display: grid;
          grid-template-columns: 2.2fr 1fr;
          gap: 1.25rem;
          min-height: 340px;
        }

        .visual-map-canvas {
          position: relative;
          background: #0d1527;
          background-image: 
            radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.15) 0%, transparent 60%),
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
          background-size: 100% 100%, 30px 30px, 30px 30px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .gps-marker-container {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pulse-ring-lg {
          position: absolute;
          width: 140px;
          height: 140px;
          border-radius: 50%;
          background: rgba(59, 130, 246, 0.15);
          border: 1px stroke rgba(59, 130, 246, 0.4);
          animation: map-pulse 3s ease-out infinite;
        }

        .pulse-ring-md {
          position: absolute;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: rgba(6, 182, 212, 0.25);
          animation: map-pulse 2s ease-out infinite;
        }

        @keyframes map-pulse {
          0% { transform: scale(0.4); opacity: 1; }
          100% { transform: scale(1.6); opacity: 0; }
        }

        .marker-pin {
          position: relative;
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #3b82f6, #06b6d4);
          border: 3px solid #ffffff;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 24px rgba(6, 182, 212, 0.6);
          z-index: 10;
          cursor: pointer;
        }

        .pet-emoji {
          transform: rotate(45deg);
          font-size: 1.35rem;
        }

        .pin-tooltip {
          position: absolute;
          top: -55px;
          left: 50%;
          transform: translateX(-50%) rotate(45deg);
          background: rgba(15, 23, 42, 0.95);
          border: 1px solid var(--border-glow);
          padding: 6px 12px;
          border-radius: 6px;
          white-space: nowrap;
          display: flex;
          flex-direction: column;
          align-items: center;
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        }

        .pin-tooltip strong {
          font-size: 0.75rem;
          color: #ffffff;
        }

        .pin-tooltip span {
          font-size: 0.68rem;
          color: var(--accent-cyan);
          font-family: monospace;
        }

        .map-overlay-card {
          position: absolute;
          bottom: 1rem;
          left: 1rem;
          background: rgba(15, 23, 42, 0.85);
          backdrop-filter: blur(8px);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 0.75rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          z-index: 5;
        }

        .map-stat-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .stat-icon-wrapper {
          width: 24px;
          height: 24px;
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.05);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-label {
          display: block;
          font-size: 0.65rem;
          color: var(--text-muted);
          line-height: 1;
        }

        .stat-value {
          font-size: 0.75rem;
          color: var(--text-primary);
        }

        .map-mode-tag {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: rgba(15, 23, 42, 0.85);
          backdrop-filter: blur(8px);
          border: 1px solid var(--border-color);
          padding: 4px 10px;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.7rem;
          color: var(--text-secondary);
        }

        .location-info-panel {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .panel-heading {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: var(--text-muted);
          margin-bottom: 1rem;
        }

        .metrics-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 1.25rem;
        }

        .metric-box {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          padding: 0.625rem 0.875rem;
          border-radius: var(--radius-sm);
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }

        .metric-lbl {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 0.04em;
        }

        .metric-val {
          font-family: monospace;
          font-size: 1rem;
          font-weight: 700;
          color: var(--accent-blue);
        }

        .metric-status-val {
          font-size: 0.825rem;
          font-weight: 700;
          color: var(--accent-emerald);
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .metric-hw-val {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .open-gmaps-btn {
          width: 100%;
          padding: 0.75rem;
          font-size: 0.8rem;
        }

        @media (max-width: 992px) {
          .map-body-wrapper {
            grid-template-columns: 1fr;
          }
          .visual-map-canvas {
            min-height: 280px;
          }
        }
      `}</style>
    </div>
  );
}
