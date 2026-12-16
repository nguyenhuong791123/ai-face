import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { householdsApi } from '../api/households';
import { leadsApi } from '../api/leads';

export default function HouseholdPage() {
  const [households, setHouseholds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [leadForm, setLeadForm] = useState({ parentName: '', studentName: '', email: '', phone: '', grade: '', brand: 'J PREP', school: '渋谷校', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [leadResult, setLeadResult] = useState<any>(null);

  useEffect(() => {
    householdsApi.getAll().then(setHouseholds).finally(() => setLoading(false));
  }, []);

  const filtered = households.filter(h =>
    h.brand?.toLowerCase().includes(search.toLowerCase()) ||
    h.school?.toLowerCase().includes(search.toLowerCase()) ||
    h.lifecycle_stage?.toLowerCase().includes(search.toLowerCase())
  );

  const brandColor: Record<string, string> = {
    'J PREP': 'badge-blue',
    'Sunnyside': 'badge-green',
    'Kids A+': 'badge-yellow',
  };

  const stageColor: Record<string, string> = {
    active: 'badge-green',
    trial: 'badge-yellow',
    lead: 'badge-blue',
    at_risk: 'badge-red',
  };

  const stageLabel: Record<string, string> = {
    active: 'アクティブ',
    trial: '体験中',
    lead: 'リード',
    at_risk: '要注意',
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await leadsApi.create(leadForm);
      setLeadResult(result);
      householdsApi.getAll().then(setHouseholds);
    } catch (err) {
      alert('登録に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">🏠 Household 360</div>
          <div className="page-subtitle">世帯一覧 — {households.length}件</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            className="form-control"
            placeholder="ブランド・校舎で検索..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 220 }}
          />
          <button className="btn btn-primary" onClick={() => { setShowLeadModal(true); setLeadResult(null); }}>
            ＋ 新規Lead登録
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-container"><span className="spinner"></span> 読み込み中...</div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>ブランド</th>
                <th>校舎</th>
                <th>ライフサイクル</th>
                <th>登録日</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(h => (
                <tr key={h.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12, color: '#6b7280' }}>{h.id.substring(0, 8)}...</td>
                  <td><span className={`badge ${brandColor[h.brand] || 'badge-gray'}`}>{h.brand}</span></td>
                  <td>{h.school}</td>
                  <td><span className={`badge ${stageColor[h.lifecycle_stage] || 'badge-gray'}`}>{stageLabel[h.lifecycle_stage] || h.lifecycle_stage}</span></td>
                  <td style={{ color: '#6b7280', fontSize: 12 }}>{new Date(h.created_at).toLocaleDateString('ja-JP')}</td>
                  <td>
                    <Link to={`/households/${h.id}`} className="btn btn-secondary btn-sm">
                      詳細 →
                    </Link>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr><td colSpan={6}><div className="empty-state"><h3>世帯が見つかりません</h3></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Lead Registration Modal */}
      {showLeadModal && (
        <div className="modal-overlay" onClick={() => setShowLeadModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>新規Lead登録（Webフォーム）</h3>
              <button onClick={() => setShowLeadModal(false)} style={{ background: 'none', border: 'none', fontSize: 20, color: '#6b7280' }}>×</button>
            </div>
            {leadResult ? (
              <div className="modal-body">
                <div className={`alert ${leadResult.isDuplicate ? 'alert-warning' : 'alert-success'}`}>
                  {leadResult.isDuplicate ? '⚠️ 既存世帯と名寄せされました' : '✅ 新規リードとして登録されました'}
                </div>
                <p style={{ color: '#374151', marginBottom: 8 }}>{leadResult.message}</p>
                <p style={{ fontSize: 12, color: '#6b7280' }}>世帯ID: {leadResult.householdId}</p>
                <div className="modal-footer" style={{ padding: '16px 0 0' }}>
                  <button className="btn btn-primary" onClick={() => setShowLeadModal(false)}>閉じる</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit}>
                <div className="modal-body">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">保護者名 *</label>
                      <input className="form-control" required value={leadForm.parentName} onChange={e => setLeadForm({ ...leadForm, parentName: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">生徒名 *</label>
                      <input className="form-control" required value={leadForm.studentName} onChange={e => setLeadForm({ ...leadForm, studentName: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">メールアドレス *</label>
                      <input className="form-control" type="email" required value={leadForm.email} onChange={e => setLeadForm({ ...leadForm, email: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">電話番号 *</label>
                      <input className="form-control" required value={leadForm.phone} onChange={e => setLeadForm({ ...leadForm, phone: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">学年</label>
                      <input className="form-control" value={leadForm.grade} onChange={e => setLeadForm({ ...leadForm, grade: e.target.value })} placeholder="例：小学3年" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">ブランド</label>
                      <select className="form-control" value={leadForm.brand} onChange={e => setLeadForm({ ...leadForm, brand: e.target.value })}>
                        <option value="J PREP">J PREP</option>
                        <option value="Sunnyside">Sunnyside</option>
                        <option value="Kids A+">Kids A+</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">校舎</label>
                      <input className="form-control" value={leadForm.school} onChange={e => setLeadForm({ ...leadForm, school: e.target.value })} placeholder="例：渋谷校" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">お問い合わせ内容</label>
                    <textarea className="form-control" rows={3} value={leadForm.message} onChange={e => setLeadForm({ ...leadForm, message: e.target.value })} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowLeadModal(false)}>キャンセル</button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? '登録中...' : '登録する'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
