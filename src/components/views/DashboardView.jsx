import React from 'react';
import SensorCardGrid from '../dashboard/SensorCard';
import LocationMap from '../dashboard/LocationMap';
import HealthCharts from '../dashboard/HealthCharts';
import AlertsPanel from '../dashboard/AlertsPanel';
import DeviceInfoCard from '../dashboard/DeviceInfoCard';
import BatteryCard from '../dashboard/BatteryCard';

export default function DashboardView({ data }) {
  return (
    <div className="dashboard-view-wrapper">
      {/* Dashboard Sub-Header */}
      <div className="dashboard-page-header">
        <div>
          <h2 className="dash-title">Buddy's Health Dashboard</h2>
          <p className="dash-subtitle">Real-time telemetry & GPS monitoring from ESP32 wearable</p>
        </div>

        <div className="online-indicator-chip">
          <span className="status-dot pulse" />
          <span className="online-text">ESP32 STREAMING LIVE</span>
        </div>
      </div>

      {/* 1. Four Main Sensor Cards Grid */}
      <SensorCardGrid data={data} />

      {/* 2. Live Location GPS Section */}
      <LocationMap data={data} />

      {/* 3. Live Health Monitoring Charts */}
      <HealthCharts history={data?.history || []} />

      {/* 4. Alerts Panel & Medical Disclaimer */}
      <AlertsPanel alerts={data?.alerts || []} />

      {/* 5. Device Specs & Battery Section Grid */}
      <div className="grid-2 device-battery-row">
        <DeviceInfoCard hardware={data?.hardware} deviceOnline={data?.deviceOnline} />
        <BatteryCard batteryPercentage={data?.batteryPercentage} />
      </div>

      <style>{`
        .dashboard-view-wrapper {
          display: flex;
          flex-direction: column;
        }

        .dashboard-page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }

        .dash-title {
          font-size: 1.65rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.2;
        }

        .dash-subtitle {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .online-indicator-chip {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(16, 185, 129, 0.12);
          border: 1px solid rgba(16, 185, 129, 0.3);
          padding: 0.4rem 0.85rem;
          border-radius: var(--radius-full);
        }

        .online-text {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--accent-emerald);
          letter-spacing: 0.05em;
        }

        .device-battery-row {
          margin-bottom: 1.5rem;
        }

        @media (max-width: 768px) {
          .dashboard-page-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
          }
        }
      `}</style>
    </div>
  );
}
