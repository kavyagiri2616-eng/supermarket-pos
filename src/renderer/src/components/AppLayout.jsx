import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const AppLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('pos_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  return (
    <div className="app-layout" style={styles.layout}>
      <style>{`
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.1); 
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.2); 
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3); 
        }
      `}</style>
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      <div className="main-content" style={styles.main}>
        <Header />
        <main className="content-area" style={styles.contentArea}>
          <div style={styles.contentGlass}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

const styles = {
  layout: {
    display: 'flex',
    height: '100vh',
    width: '100vw',
    backgroundColor: 'var(--bg-color)',
    backgroundImage: 'radial-gradient(circle at top right, var(--primary-glow), transparent 40%), radial-gradient(circle at bottom left, var(--primary-glow), transparent 40%)',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  contentArea: {
    flex: 1,
    padding: '24px',
    overflowY: 'auto',
    position: 'relative',
    zIndex: 1,
  },
  contentGlass: {
    background: 'var(--card-bg)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderRadius: '16px',
    border: '1px solid var(--border-color)',
    padding: '24px',
    minHeight: '100%',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
    color: 'var(--text-color)',
  }
};

export default AppLayout;
