import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Guides from './pages/Guides';
import Tasks from './pages/Tasks';
import Promos from './pages/Promos';
import Subscriptions from './pages/Subscriptions';
import Notifications from './pages/Notifications';

const NAV_LINKS = [
  { path: '/', label: '📊 Dashboard', exact: true },
  { path: '/users', label: '👥 Users' },
  { path: '/guides', label: '📚 Guides' },
  { path: '/tasks', label: '✅ Tasks' },
  { path: '/promos', label: '🎟️ Promos' },
  { path: '/subscriptions', label: '💳 Subscriptions' },
  { path: '/notifications', label: '🔔 Notifications' },
];

const styles = {
  layout: { display: 'flex', minHeight: '100vh' } as React.CSSProperties,
  sidebar: {
    width: 220,
    backgroundColor: '#13131f',
    borderRight: '1px solid #2a2a3e',
    padding: '24px 0',
    display: 'flex',
    flexDirection: 'column' as const,
    flexShrink: 0,
  },
  logo: {
    padding: '0 20px 24px',
    borderBottom: '1px solid #2a2a3e',
    marginBottom: 16,
  },
  logoText: { fontSize: 22, fontWeight: 900, color: '#fff' },
  logoAccent: { color: '#00BFA5' },
  nav: { display: 'flex', flexDirection: 'column' as const, gap: 2 },
  link: {
    display: 'block',
    padding: '10px 20px',
    color: '#9ca3af',
    fontSize: 14,
    fontWeight: 500,
    borderRadius: 0,
    transition: 'all 0.15s',
  },
  main: { flex: 1, overflow: 'auto' },
};

export default function App() {
  return (
    <BrowserRouter>
      <div style={styles.layout}>
        <aside style={styles.sidebar}>
          <div style={styles.logo}>
            <span style={styles.logoText}>IQ<span style={styles.logoAccent}>Maxx</span></span>
            <div style={{ color: '#6b7280', fontSize: 11, marginTop: 4 }}>Admin Panel</div>
          </div>
          <nav style={styles.nav}>
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.exact}
                style={({ isActive }) => ({
                  ...styles.link,
                  backgroundColor: isActive ? '#1a1a2e' : 'transparent',
                  color: isActive ? '#00BFA5' : '#9ca3af',
                  borderLeft: isActive ? '3px solid #00BFA5' : '3px solid transparent',
                })}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main style={styles.main}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/guides" element={<Guides />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/promos" element={<Promos />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            <Route path="/notifications" element={<Notifications />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
