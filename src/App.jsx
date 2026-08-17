import React, { useState, useEffect } from 'react';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';

// Navigation Views
import DashboardView from './components/views/DashboardView';
import LiveMonitoringView from './components/views/LiveMonitoringView';
import GpsTrackerView from './components/views/GpsTrackerView';
import HealthHistoryView from './components/views/HealthHistoryView';
import DeviceConfigView from './components/views/DeviceConfigView';
import SettingsView from './components/views/SettingsView';

// IoT Telemetry Service
import { 
  subscribeToPetData, 
  getPetData, 
  getInitialPetData 
} from './services/petDataService';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [petData, setPetData] = useState(getInitialPetData());
  const [theme, setTheme] = useState('dark');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Apply dark/light attribute to HTML root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Subscribe to real-time IoT Telemetry Stream (2500ms updates)
  useEffect(() => {
    const unsubscribe = subscribeToPetData((data) => {
      setPetData(data);
    }, 2500);

    return () => unsubscribe();
  }, []);

  // Manual Refresh Handler
  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    const data = await getPetData();
    setPetData(data);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="app-container">
      {/* Collapsible / Responsive Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={mobileNavOpen}
        setIsOpen={setMobileNavOpen}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Main App Workspace */}
      <div className="main-wrapper">
        {/* Sticky Top Header Bar */}
        <Topbar
          data={petData}
          isRefreshing={isRefreshing}
          onRefresh={handleManualRefresh}
          onToggleMobileNav={() => setMobileNavOpen(true)}
        />

        {/* View Switcher Content Area */}
        <main className="content-area">
          {activeTab === 'dashboard' && (
            <DashboardView data={petData} />
          )}

          {activeTab === 'monitoring' && (
            <LiveMonitoringView data={petData} />
          )}

          {activeTab === 'gps' && (
            <GpsTrackerView data={petData} />
          )}

          {activeTab === 'history' && (
            <HealthHistoryView history={petData?.history || []} />
          )}

          {activeTab === 'device' && (
            <DeviceConfigView data={petData} />
          )}

          {activeTab === 'settings' && (
            <SettingsView />
          )}
        </main>
      </div>
    </div>
  );
}
