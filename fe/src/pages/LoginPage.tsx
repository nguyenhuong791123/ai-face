import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import client from '../api/client';

const demoAccounts = [
  { email: 'admin@jprep.jp', label: '管理者', color: '#dc2626' },
  { email: 'manager@jprep.jp', label: '校舎長', color: '#2563eb' },
  { email: 'staff@jprep.jp', label: 'スタッフ', color: '#6b7280' },
  { email: 'executive@jprep.jp', label: '経営層', color: '#7c3aed' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('manager@jprep.jp');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await client.post('/auth/login', { email, password });
      setAuth(res.data.access_token, res.data.user);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'ログインに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 64, height: 64, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 16px', boxShadow: '0 8px 32px rgba(99,102,241,0.4)' }}>J</div>
          <h1 style={{ color: 'white', fontSize: 24, fontWeight: 700, marginBottom: 4 }}>J PREP CRM × AI</h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>Customer Management Platform</p>
        </div>

        {/* Login Card */}
        <div style={{ background: 'white', borderRadius: 16, padding: 32, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24, color: '#1f2937' }}>ログイン</h2>
          
          {error && <div className="alert alert-error">{error}</div>}
          
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">メールアドレス</label>
              <input
                className="form-control"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="email@jprep.jp"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">パスワード</label>
              <input
                className="form-control"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="パスワードを入力"
                required
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 15, marginTop: 8 }}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }}></span> ログイン中...</> : 'ログイン'}
            </button>
          </form>

          {/* Demo accounts */}
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid #e5e7eb' }}>
            <p style={{ fontSize: 11, color: '#9ca3af', marginBottom: 10, textAlign: 'center' }}>デモアカウント（パスワード: password）</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {demoAccounts.map(acc => (
                <button
                  key={acc.email}
                  onClick={() => { setEmail(acc.email); setPassword('password'); }}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 6,
                    border: `1px solid ${email === acc.email ? acc.color : '#e5e7eb'}`,
                    background: email === acc.email ? acc.color + '15' : 'white',
                    color: email === acc.email ? acc.color : '#6b7280',
                    fontSize: 11,
                    cursor: 'pointer',
                    fontWeight: email === acc.email ? 600 : 400,
                    transition: 'all 0.15s',
                  }}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}