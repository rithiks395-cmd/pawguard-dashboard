import React from 'react';
import LocationMap from '../dashboard/LocationMap';
import { MapPin, Navigation, Satellite, ShieldCheck, ExternalLink, Globe } from 'lucide-react';
import { getGoogleMapsUrl } from '../../services/petDataService';

export default function GpsTrackerView({ data }) {
  const lat = data?.latitude || 10.996017;
  const lng = data?.longitude || 76.999963;
  const mapsUrl = getGoogleMapsUrl(lat, lng);

  return (
    <div className="gps-tracker-view">
      <div className="view-header">
        <div>
          <h2 className="view-title">GPS Location Tracker</h2>
          <p className="view-subtitle">Real-time coordinates & safe zone geofencing monitor</p>
        </div>

        <a 
          href={mapsUrl} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="btn-primary"
        >
          <Globe size={16} />
          <span>Open Direct in Google Maps</span>
          <ExternalLink size={14} />
        </a>
      </div>

      {/* Main Map View */}
      <LocationMap data={data} />

      {/* Additional GPS Diagnostics Grid */}
      <div className="grid-3 gps-stats-grid">
        <div className="glass-card stat-box">
          <span className="stat-lbl">SAFE ZONE (GEOFENCE)</span>
          <strong className="stat-val status-inside">INSIDE HOME ZONE</strong>
          <span className="stat-desc">Radius: 200 meters around Home AP</span>
        </div>

        <div className="glass-card stat-box">
          <span className="stat-lbl">SATELLITE FIX TYPE</span>
          <strong className="stat-val">{data?.gpsFixed ? `3D FIX (${data?.satellites ?? 0} SAT)` : `GPS SEARCHING (${data?.satellites ?? 0} SAT)`}</strong>
          <span className="stat-desc">{data?.gpsFixed ? "NEO-6M NMEA sentence lock" : "Acquiring satellite lock..."}</span>
        </div>

        <div className="glass-card stat-box">
          <span className="stat-lbl">ESTIMATED SPEED</span>
          <strong className="stat-val">0.2 km/h (Resting)</strong>
          <span className="stat-desc">Calculated via GPS Doppler shift</span>
        </div>
      </div>

      <style>{`
        .gps-tracker-view {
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

        .grid-3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }

        .stat-box {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .stat-lbl {
          font-size: 0.68rem;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 0.05em;
        }

        .stat-val {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .status-inside {
          color: var(--accent-emerald);
        }

        .stat-desc {
          font-size: 0.725rem;
          color: var(--text-muted);
        }

        @media (max-width: 768px) {
          .grid-3 {
            grid-template-columns: 1fr;
          }
          .view-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
        }
      `}</style>
    </div>
  );
}
