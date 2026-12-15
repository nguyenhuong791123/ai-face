import React, { useEffect, useState } from 'react';
import { studentsApi } from '../api/students';

export default function TrialPage() {
  const [trials, setTrials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ studentId: '', dealId: '', trialDate: '', school: '渋谷校', instructor: '' });
  const [saving, setSaving] = useState(false);
  const [students, setStudents] = useState<any[]>([]);

  const load = () => {
    Promise.all([studentsApi.getTrials(), studentsApi.getAll()]).then(([t, s]) => {
      setTrials(t);
      setStudents(s);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await studentsApi.createTrial(form);
      setShowModal(false);
      setForm({ studentId: '', dealId: '', trialDate: '', school: '渋谷校', instructor: '' });
      load();
    } finally {
      setSaving(false);
    }
  };

  const statusColor: Record<string, string> = { scheduled: 'badge-blue', completed: 'badge-green', cancelled: 'badge-red' };
  const statusLabel: Record<string, string> = { scheduled: '予定', completed: '完了', cancelled: 'キャンセル' };

  if (loading) return <div className="loading-container"><span className="spinner"></span> 読み込み中...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">🎓 体験・入塾管理</div>
          <div className="page-subtitle">体験申込 {trials.length}件 / Follow-up Workflow管理</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>＋ 体験登録</button>
      </div>

      {/* Follow-up Workflow Info */}
      <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, #667eea15, #764ba215)' }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>🔄 Follow-up Workflow（自動フォロー）</h3>
        <div style={{ display: 'flex', gap: 16 }}>
          {[
            { day: 'Day 0', label: 'LINEお礼配信', desc: '体験完了後、LINE自動配信', color: '#6366f1' },
            { day: 'Day 2', label: 'フォロータスク', desc: '保護者へ電話フォロー', color: '#d97706' },
            { day: 'Day 5', label: 'リマインド', desc: '入塾未確定の場合リマインド', color: '#dc2626' },
          ].map(step => (
            <div key={step.day} style={{ flex: 1, background: 'white', borderRadius: 8, padding: 12, borderTop: `3px solid ${step.color}` }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: step.color, marginBottom: 4 }}>{step.day}</div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{step.label}</div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>{step.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr><th>生徒名</th><th>学年</th><th>ブランド</th><th>体験日</th><th>校舎</th><th>講師</th><th>担当スタッフ</th><th>ステータス</th><th>Day0</th><th>Day2</th><th>Day5</th></tr>
          </thead>
          <tbody>
            {trials.map((trial: any) => (
              <tr key={trial.id}>
                <td style={{ fontWeight: 600 }}>{trial.student_name}</td>
                <td>{trial.grade}</td>
                <td><span className="badge badge-blue" style={{ fontSize: 10 }}>{trial.brand}</span></td>
                <td>{trial.trial_date ? new Date(trial.trial_date).toLocaleDateString('ja-JP') : '—'}</td>
                <td>{trial.school}</td>
                <td>{trial.instructor || '—'}</td>
                <td>{trial.assigned_staff || '—'}</td>
                <td><span className={`badge ${statusColor[trial.status] || 'badge-gray'}`}>{statusLabel[trial.status] || trial.status}</span></td>
                <td style={{ textAlign: 'center' }}>{trial.follow_up_day0 ? '✅' : '⬜'}</td>
                <td style={{ textAlign: 'center' }}>{trial.follow_up_day2 ? '✅' : '⬜'}</td>
                <td style={{ textAlign: 'center' }}>{trial.follow_up_day5 ? '✅' : '⬜'}</td>
              </tr>
            ))}
            {!trials.length && <tr><td colSpan={11}><div className="empty-state"><h3>体験申込がありません</h3></div></td></tr>}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>体験申込登録</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: 20, color: '#6b7280' }}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">生徒 *</label>
                  <select className="form-control" required value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })}>
                    <option value="">選択してください</option>
                    {students.map((s: any) => <option key={s.id} value={s.id}>{s.name}（{s.grade}）</option>)}
                  </select>
                </div>
                <div className="form-group"><label className="form-label">体験日時 *</label><input className="form-control" type="datetime-local" required value={form.trialDate} onChange={e => setForm({ ...form, trialDate: e.target.value })} /></div>
                <div className="form-group">
                  <label className="form-label">校舎</label>
                  <select className="form-control" value={form.school} onChange={e => setForm({ ...form, school: e.target.value })}>
                    <option>渋谷校</option><option>新宿校</option><option>池袋校</option><option>品川校</option>
                  </select>
                </div>
                <div className="form-group"><label className="form-label">担当講師</label><input className="form-control" value={form.instructor} onChange={e => setForm({ ...form, instructor: e.target.value })} /></div>
                <div className="alert alert-info" style={{ marginTop: 8 }}>
                  💡 登録後、Day0のLINEお礼配信タスクが自動発行されます
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>キャンセル</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '登録中...' : '登録'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}