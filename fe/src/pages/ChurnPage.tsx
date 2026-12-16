import React, { useEffect, useState } from 'react';
import { churnApi } from '../api/churn';
import { tasksApi } from '../api/tasks';
import { useAuthStore } from '../store/authStore';

export default function ChurnPage() {
  const { user } = useAuthStore();
  const [churnList, setChurnList] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [taskMsg, setTaskMsg] = useState('');

  const canView = ['admin', 'executive', 'branch_manager'].includes(user?.role || '');

  useEffect(() => {
    if (canView) {
      churnApi.getList().then(setChurnList).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [canView]);

  const handlePredict = async (studentId: string) => {
    setPredicting(true);
    setPrediction(null);
    try {
      const result = await churnApi.predict(studentId);
      setPrediction(result);
    } finally {
      setPredicting(false);
    }
  };

  const handleNbaTask = async (action: any) => {
    if (!selected) return;
    await tasksApi.create({
      householdId: selected.household_id,
      title: action.title,
      description: action.description,
      priority: action.priority,
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });
    setTaskMsg(`「${action.title}」をタスクに追加しました ✅`);
    setTimeout(() => setTaskMsg(''), 3000);
  };

  const levelColor: Record<string, string> = { HIGH: '#dc2626', MED: '#d97706', LOW: '#16a34a' };
  const levelBg: Record<string, string> = { HIGH: '#fee2e2', MED: '#fef9c3', LOW: '#dcfce7' };

  if (!canView) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 48 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>アクセス権限がありません</h2>
        <p style={{ color: '#6b7280' }}>Churn Prediction は校舎長以上のロールのみ閲覧可能です</p>
      </div>
    );
  }

  if (loading) return <div className="loading-container"><span className="spinner"></span> 読み込み中...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">🔮 Churn Prediction & Next Best Action</div>
          <div className="page-subtitle">LightGBM予測 / SHAP根拠表示 / AIアクション提案</div>
        </div>
      </div>

      {taskMsg && <div className="alert alert-success">{taskMsg}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Left: Churn List */}
        <div>
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6' }}>
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>退塾リスク一覧</h3>
            </div>
            <table className="table">
              <thead><tr><th>生徒名</th><th>学年</th><th>スコア</th><th>リスク</th><th>操作</th></tr></thead>
              <tbody>
                {churnList.map((r: any) => (
                  <tr key={r.id} style={{ background: selected?.student_id === r.student_id ? '#f0f9ff' : '' }}>
                    <td style={{ fontWeight: 600 }}>{r.student_name}</td>
                    <td>{r.grade}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: '#f3f4f6', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ width: `${r.churn_score * 100}%`, height: '100%', background: levelColor[r.churn_level], borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600, color: levelColor[r.churn_level] }}>{(r.churn_score * 100).toFixed(0)}%</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ background: levelBg[r.churn_level], color: levelColor[r.churn_level], padding: '2px 8px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                        {r.churn_level}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => { setSelected(r); handlePredict(r.student_id); }}>
                        分析
                      </button>
                    </td>
                  </tr>
                ))}
                {!churnList.length && <tr><td colSpan={5}><div className="empty-state"><p>データなし</p></div></td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Prediction Detail */}
        <div>
          {predicting && <div className="loading-container"><span className="spinner"></span> AI予測中...</div>}
          {prediction && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Score Card */}
              <div className="card" style={{ borderTop: `4px solid ${levelColor[prediction.churnLevel]}` }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 800 }}>{prediction.studentName}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>Churn Score (LightGBM)</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 36, fontWeight: 900, color: levelColor[prediction.churnLevel] }}>
                      {(prediction.churnScore * 100).toFixed(0)}%
                    </div>
                    <span style={{ background: levelBg[prediction.churnLevel], color: levelColor[prediction.churnLevel], padding: '3px 10px', borderRadius: 999, fontSize: 14, fontWeight: 700 }}>
                      {prediction.churnLevel}
                    </span>
                  </div>
                </div>
                {/* SHAP Reason */}
                <div style={{ background: '#f8fafc', borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6 }}>📊 SHAP 根拠（AI解説）</div>
                  <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.6 }}>{prediction.shapReason}</div>
                </div>
              </div>

              {/* NBA Actions */}
              <div className="card">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>💡 Next Best Action</h3>
                {prediction.nbaActions?.map((action: any) => (
                  <div key={action.id} style={{ background: '#f9fafb', borderRadius: 8, padding: 12, marginBottom: 10, border: '1px solid #e5e7eb' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{action.title}</div>
                        <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>{action.description}</div>
                        <span className={`badge ${action.priority === 'urgent' ? 'badge-red' : action.priority === 'high' ? 'badge-yellow' : 'badge-blue'}`} style={{ fontSize: 10 }}>
                          {action.priority === 'urgent' ? '緊急' : action.priority === 'high' ? '高優先' : '通常'}
                        </span>
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => handleNbaTask(action)} style={{ flexShrink: 0 }}>
                        タスク化
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {!prediction && !predicting && (
            <div className="card empty-state">
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔮</div>
              <h3>生徒を選択してください</h3>
              <p>左のリストから生徒を選択するとChurn予測が表示されます</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}