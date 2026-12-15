import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const navItems = [
  { path: '/dashboard', label: '経営ダッシュボード', icon: '📊', roles: ['admin', 'executive', 'branch_manager', 'staff'] },
  { path: '/households', label: 'Household 360', icon: '🏠', roles: ['admin', 'executive', 'branch_manager', 'staff'] },
  { path: '/pipeline', label: 'パイプライン管理', icon: '📋', roles: ['admin', 'executive', 'branch_manager', 'staff'] },
  { path: '/trials', label: '体験・入塾管理', icon: '🎓', roles: ['admin', 'executive', 'branch_manager', 'staff'] },
  { path: '/churn', label: 'Churn Prediction', icon: '🔮', roles: ['admin', 'executive', 'branch_manager'] },
  { path: '/rag', label: 'ナレッジ検索', icon: '🔍', roles: ['admin', 'executive', 'branch_manager', 'staff'] },
];

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabel: Record<string, string> = {
    admin: '管理者',
    executive: '経営層',
    branch_manager: '校舎長',
    staff: 'スタッフ',
  };

  const roleBadge: Record<string, string> = {
    admin: 'badge-red',
    executive: 'badge-purple',
    branch_manager: 'badge-blue',
    staff: 'badge-gray',
  };

  const filteredNav = navItems.filter(item => item.roles.includes(user?.role || ''));

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? '240px' : '60px',
        background: '#1e1b4b',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.2s',
        overflow: 'hidden',
        flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>J</div>
          {sidebarOpen && (
            <div>
              <div style={{ color: 'white', fontWeight: 700, fontSize: 13 }}>J PREP CRM</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10 }}>AI Platform</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
          {filteredNav.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 8,
                marginBottom: 2,
                color: isActive ? 'white' : 'rgba(255,255,255,0.65)',
                background: isActive ? 'rgba(99,102,241,0.3)' : 'transparent',
                transition: 'all 0.15s',
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              })}
            >
              <span style={{ fontSize: 18, flexShrink: 0 }}>{item.icon}</span>
              {sidebarOpen && item.label}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        {sidebarOpen && (
          <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ color: 'white', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{user?.name}</div>
            <div style={{ marginBottom: 8 }}>
              <span className={`badge ${roleBadge[user?.role || ''] || 'badge-gray'}`} style={{ fontSize: 10 }}>
                {roleLabel[user?.role || ''] || user?.role}
              </span>
              {user?.school && <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginLeft: 6 }}>{user.school}</span>}
            </div>
            <button onClick={handleLogout} style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)', border: 'none', padding: '6px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', width: '100%' }}>
              ログアウト
            </button>
          </div>
        )}
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <header style={{ background: 'white', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', flexShrink: 0 }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#6b7280', padding: 4 }}
          >
            ☰
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ fontSize: 12, color: '#6b7280' }}>2026-12-15</div>
            <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 14 }}>
              {user?.name?.[0] || 'U'}
            </div>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}