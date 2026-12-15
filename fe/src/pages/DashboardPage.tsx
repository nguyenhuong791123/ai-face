import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, FunnelChart, Funnel, LabelList, LineChart, Line, Legend } from 'recharts';
import { dashboardApi } from '../api/dashboard';
import { tasksApi } from '../api/tasks';

export default function DashboardPage() {
  const [kpiData, setKpiData] = useState<any>(null);
  const [benchmark, setBenchmark] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.getKpi(),
      dashboardApi.getBenchmark(),
      tasksApi.getAlerts(),
    ]).then(([kpi, bench, alrts]) => {
      setKpiData(kpi);
      setBenchmark(bench);
      setAlerts(alrts);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-container"><span className="spinner"></span> 読み込み中...</div>;

  const { kpi, funnel } = kpiData;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">📊 経営ダッシュボード</div>
          <div className="page-subtitle">J PREP CRM × AI Platform — リアルタイムKPI監視</div>
        </div>
      </div>

      {/* Alert Banner */}
      {alerts.length > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: 20 }}>
          🚨 <strong>{alerts.length}件</strong>の未対応リードが24時間以上放置されています。早急に対応してください。
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
        <KpiCard label="総リード数" value={kpi.totalLeads} unit="件" icon="👥" color="#2563eb" />
        <KpiCard label="体験申込" value={kpi.trials} unit="件" icon="🎯" color="#7c3aed" />
        <KpiCard label="入塾数" value={kpi.enrollments} unit="件" icon="🎓" color="#16a34a" />
        <KpiCard label="成約率" value={kpi.conversionRate} unit="%" icon="📈" color="#d97706" target={`目標${kpi.targetConversionRate}%`} />
        <KpiCard label="チャーンHIGH" value={kpi.highChurnCount} unit="名" icon="⚠️" color="#dc2626" />
        <KpiCard label="未対応アラート" value={kpi.alertCount} unit="件" icon="🔔" color="#dc2626" alert />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Revenue Impact */}
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>💰 年間増収ポテンシャル</h3>
          <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
            <div style={{ flex: 1, background: '#dbeafe', borderRadius: 8, padding: 16, textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#1d4ed8' }}>+1,500万円</div>
              <div style={{ fontSize: 12, color: '#3b82f6', marginTop: 4 }}>入塾率向上</div>
              <div style={{ fontSize: 11, color: '#93c5fd', marginTop: 2 }}>69% → 75%</div>
            </div>
            <div style={{ flex: 1, background: '#dcfce7', borderRadius: 8, padding: 16, textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#15803d' }}>+2,200万円</div>
              <div style={{ fontSize: 12, color: '#16a34a', marginTop: 4 }}>退塾防止</div>
              <div style={{ fontSize: 11, color: '#86efac', marginTop: 2' }}>退塾率25%低減</div>
            </div>
          </div>
          <div style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', borderRadius: 8, padding: 16, textAlign: 'center', color: 'white' }}>
            <div style={{ fontSize: 28, fontWeight: 800 }}>3,700万円</div>
            <div style={{ fontSize: 12, opacity: 0.9, marginTop: 4 }}>年間増収ポテンシャル合計</div>
          </div>
        </div>

        {/* Funnel */}
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>🔽 入塾ファネル</h3>
          {funnel.map((stage: any, i: number) => (
            <div key={i} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 13, color: '#374151' }}>{stage.stage}</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{stage.count}件 ({stage.rate}%)</span>
              </div>
              <div style={{ background: '#f3f4f6', borderRadius: 4, height: 8, overflow: 'hidden' }}>
                <div style={{
                  width: `${stage.rate}%`,
                  height: '100%',
                  background: i === 0 ? '#6366f1' : i === 1 ? '#8b5cf6' : '#10b981',
                  borderRadius: 4,
                  transition: 'width 0.5s',
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>📈 月次トレンド</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={benchmark?.monthlyTrend || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="leads" name="リード数" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="enrollments" name="入塾数" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* School Benchmark */}
      <div className="card">
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>🏫 校舎間ベンチマーク</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={benchmark?.schools || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="leads" name="リード" fill="#6366f1" radius={[3,3,0,0]} />
            <Bar dataKey="trials" name="体験" fill="#8b5cf6" radius={[3,3,0,0]} />
            <Bar dataKey="enrollments" name="入塾" fill="#10b981" radius={[3,3,0,0]} />
          </BarChart>
        </ResponsiveContainer>
        <div style={{ marginTop: 16, overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>校舎</th>
                <th>リード</th>
                <th>体験</th>
                <th>入塾</th>
                <th>成約率</th>
                <th>退塾率</th>
              </tr>
            </thead>
            <tbody>
              {benchmark?.schools?.map((s: any) => (
                <tr key={s.name}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>{s.leads}</td>
                  <td>{s.trials}</td>
                  <td>{s.enrollments}</td>
                  <td>
                    <span className={`badge ${s.conversionRate >= 72 ? 'badge-green' : 'badge-yellow'}`}>
                      {s.conversionRate}%
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${s.churnRate <= 18 ? 'badge-green' : 'badge-red'}`}>
                      {s.churnRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, unit, icon, color, target, alert }: any) {
  return (
    <div className="card" style={{ borderTop: `3px solid ${color}`, position: 'relative' }}>
      {alert && value > 0 && (
        <div style={{ position: 'absolute', top: 10, right: 10, width: 8, height: 8, background: '#dc2626', borderRadius: '50%', animation: 'pulse 2s infinite' }} />
      )}
      <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color }}>{value}<span style={{ fontSize: 14, fontWeight: 500, marginLeft: 2 }}>{unit}</span></div>
      <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>{label}</div>
      {target && <div style={{ fontSize: 11, color: color, marginTop: 2 }}>{target}</div>}
    </div>
  );
}