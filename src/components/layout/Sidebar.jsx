import React from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  MapPin, 
  History, 
  Cpu, 
  Settings, 
  PawPrint,
  Moon,
  Sun,
  ShieldCheck,
  X
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen, theme, toggleTheme }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'monitoring', label: 'Live Monitoring', icon: Activity },
    { id: 'gps', label: 'GPS Location', icon: MapPin },
    { id: 'history', label: 'Health History', icon: History },
    { id: 'device', label: 'Device Details', icon: Cpu },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)} 
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            zIndex: 40,
            backdropFilter: 'blur(4px)'
          }}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`}>
        {/* Brand Logo Header */}
        <div className="sidebar-header">
          <div className="brand-logo">
            <div className="logo-icon-bg">
              <PawPrint size={22} color="#ffffff" />
            </div>
            <div className="brand-text">
              <span className="brand-name">PawGuard</span>
              <span className="brand-tag">ESP32 Health IoT</span>
            </div>
          </div>
          {/* Mobile close button */}
          <button className="mobile-close-btn" onClick={() => setIsOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {/* Pet Profile Mini Card */}
        <div className="pet-mini-card">
          <div className="pet-avatar">🐶</div>
          <div className="pet-info">
            <div className="pet-name">Buddy</div>
            <div className="pet-breed">Golden Retriever • 3y</div>
          </div>
          <span className="badge badge-emerald" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
            Active
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="nav-menu">
          <div className="nav-group-label">MAIN NAVIGATION</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={19} className="nav-icon" />
                <span className="nav-label">{item.label}</span>
                {isActive && <div className="active-indicator" />}
              </button>
            );
          })}
        </nav>

        {/* Footer Theme Toggle */}
        <div className="sidebar-footer">
          <button className="theme-toggle-btn" onClick={toggleTheme}>
            {theme === 'dark' ? (
              <>
                <Sun size={18} color="#f59e0b" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon size={18} color="#8b5cf6" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </aside>

      <style>{`
        .sidebar {
          width: 260px;
          background: var(--bg-sidebar);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: sticky;
          top: 0;
          z-index: 50;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .sidebar-header {
          padding: 1.25rem 1.25rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border-color);
        }

        .brand-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .logo-icon-bg {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: linear-gradient(135deg, #3b82f6, #06b6d4);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(6, 182, 212, 0.35);
        }

        .brand-text {
          display: flex;
          flex-direction: column;
        }

        .brand-name {
          font-family: var(--font-family-title);
          font-weight: 800;
          font-size: 1.25rem;
          letter-spacing: -0.02em;
          color: #ffffff;
          line-height: 1.1;
        }

        .brand-tag {
          font-size: 0.65rem;
          color: var(--text-muted);
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .mobile-close-btn {
          display: none;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
        }

        .pet-mini-card {
          margin: 1rem 1rem 0.5rem 1rem;
          padding: 0.75rem 0.875rem;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .pet-avatar {
          font-size: 1.5rem;
        }

        .pet-info {
          flex: 1;
        }

        .pet-name {
          font-weight: 700;
          font-size: 0.875rem;
          color: var(--text-primary);
        }

        .pet-breed {
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        .nav-menu {
          flex: 1;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          overflow-y: auto;
        }

        .nav-group-label {
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: var(--text-muted);
          margin-bottom: 0.5rem;
          padding-left: 0.5rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          padding: 0.75rem 0.875rem;
          border-radius: var(--radius-sm);
          border: none;
          background: transparent;
          color: var(--text-secondary);
          font-family: var(--font-family-body);
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          position: relative;
          transition: var(--transition-fast);
          width: 100%;
          text-align: left;
        }

        .nav-item:hover {
          background: rgba(255, 255, 255, 0.06);
          color: var(--text-primary);
        }

        .nav-item.active {
          background: linear-gradient(90deg, rgba(59, 130, 246, 0.15), rgba(6, 182, 212, 0.08));
          color: #3b82f6;
          font-weight: 600;
        }

        .active-indicator {
          position: absolute;
          right: 0;
          top: 20%;
          bottom: 20%;
          width: 3px;
          background: #3b82f6;
          border-radius: 4px 0 0 4px;
        }

        .demo-tools-box {
          margin: 0.5rem 1rem;
          padding: 0.75rem;
          background: rgba(6, 182, 212, 0.08);
          border: 1px dashed rgba(6, 182, 212, 0.3);
          border-radius: var(--radius-sm);
        }

        .demo-tools-title {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--accent-cyan);
          letter-spacing: 0.04em;
        }

        .demo-tools-desc {
          font-size: 0.68rem;
          color: var(--text-muted);
          margin: 0.25rem 0 0.5rem 0;
        }

        .demo-buttons {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .demo-btn {
          font-size: 0.7rem;
          font-weight: 600;
          padding: 0.35rem 0.5rem;
          border-radius: 4px;
          border: none;
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .demo-btn.temp-spike {
          background: rgba(244, 63, 94, 0.2);
          color: #f43f5e;
          border: 1px solid rgba(244, 63, 94, 0.4);
        }

        .demo-btn.temp-spike:hover {
          background: rgba(244, 63, 94, 0.35);
        }

        .demo-btn.hr-spike {
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
          border: 1px solid rgba(245, 158, 11, 0.4);
        }

        .demo-btn.hr-spike:hover {
          background: rgba(245, 158, 11, 0.35);
        }

        .sidebar-footer {
          padding: 1rem;
          border-top: 1px solid var(--border-color);
        }

        .theme-toggle-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          width: 100%;
          padding: 0.625rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .theme-toggle-btn:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        @media (max-width: 992px) {
          .sidebar {
            position: fixed;
            left: 0;
            top: 0;
            bottom: 0;
            transform: translateX(-100%);
          }
          .sidebar.mobile-open {
            transform: translateX(0);
          }
          .mobile-close-btn {
            display: block;
          }
        }
      `}</style>
    </>
  );
}
