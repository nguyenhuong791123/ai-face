import React, { useEffect, useState } from 'react';
import { pipelineApi } from '../api/pipeline';

const COLUMNS = [
  { key: 'lead', label: 'リード', color: '#6366f1', bg: '#eef2ff' },
  { key: 'trial', label: '体験', color: '#d97706', bg: '#fffbeb' },
  { key: 'enrollment', label: '入塾', color: '#16a34a', bg: '#f0fdf4' },
  { key: 'lost', label: '失注', color: '#6b7280', bg: '#f9fafb' },
];

const channelIcon: Record<string, string> = { web: '🌐', line: '💚', phone: '📞', web_form: '📝' };

export default function PipelinePage() {
  const [pipeline, setPipeline] = useState<Record<string, any[]>>({ lead: [], trial: [], enrollment: [], lost: [] });
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState<{ deal: any; from: string } | null>(null);
  const [showNewDeal, setShowNewDeal] = useState(false);
  const [newDeal, setNewDeal] = useState({ householdId: '', assignedSchool: '渋谷校', channel: 'web', notes: '', assignedStaff: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    pipelineApi.getKanban().then(setPipeline).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDragStart = (deal: any, from: string) => setDragging({ deal, from });
  const handleDrop = async (toStatus: string) => {
    if (!dragging || dragging.from === toStatus) { setDragging(null); return; }
    await pipelineApi.updateStatus(dragging.deal.id, toStatus);
    setDragging(null);
    load();
  };

  const handleNewDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await pipelineApi.createDeal({ ...newDeal, status: 'lead' });
      setShowNewDeal(false);
      setNewDeal({ householdId: '', assignedSchool: '渋谷校', channel: 'web', notes: '', assignedStaff: '' });
      load();
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-container"><span className="spinner"></span> 読み込み中...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">📋 パイプライン管理</div>
          <div className="page-subtitle">Lead → Trial → Enrollment カンバン管理</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowNewDeal(true)}>＋ 案件追加</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, alignItems: 'start' }}>
        {COLUMNS.map(col => (
          <div
            key={col.key}
            onDragOver={e => e.preventDefault()}
            onDrop={() => handleDrop(col.key)}
            style={{ background: col.bg, borderRadius: 10, padding: 12, minHeight: 400, border: `2px dashed ${dragging ? col.color + '40' : 'transparent'}`, transition: 'border-color 0.15s' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: col.color }} />
                <span style={{ fontWeight: 700, fontSize: 14, color: col.color }}>{col.label}</span>
              </div>
              <span style={{ background: col.color, color: 'white', borderRadius: 999, padding: '1px 8px', fontSize: 12, fontWeight: 700 }}>
                {pipeline[col.key]?.length || 0}
              </span>
            </div>

            {(pipeline[col.key] || []).map((deal: any) => (
              <div
                key={deal.id}
                draggable
                onDragStart={() => handleDragStart(deal, col.key)}
                style={{
                  background: 'white',
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 10,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  cursor: 'grab',
                  borderLeft: `3px solid ${col.color}`,
                  transition: 'transform 0.1s',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>
                  {deal.parent_name || '保護者不明'}
                </div>
                {deal.student_name && (
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>
                    👦 {deal.student_name} {deal.grade && `(${deal.grade})`}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className="badge badge-gray" style={{ fontSize: 10 }}>{channelIcon[deal.channel]} {deal.channel}</span>
                  {deal.brand && <span className="badge badge-blue" style={{ fontSize: 10 }}>{deal.brand}</span>}
                </div>
                {deal.assigned_staff && <div style={{ fontSize: 11, color: '#9ca3af' }}>担当: {deal.assigned_staff}</div>}
                {deal.notes && <div style={{ fontSize: 11, color: '#374151', marginTop: 4, lineHeight: 1.4 }}>{deal.notes.substring(0, 60)}{deal.notes.length > 60 ? '...' : ''}</div>}
                <div style={{ fontSize: 10, color: '#c4c4c4', marginTop: 6 }}>
                  {new Date(deal.created_at).toLocaleDateString('ja-JP')}
                </div>
              </div>
            ))}
            {!pipeline[col.key]?.length && (
              <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: 13, padding: '24px 0' }}>案件なし</div>
            )}
          </div>
        ))}
      </div>

      {showNewDeal && (
        <div className="modal-overlay" onClick={() => setShowNewDeal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>案件追加</h3>
              <button onClick={() => setShowNewDeal(false)} style={{ background: 'none', border: 'none', fontSize: 20, color: '#6b7280' }}>×</button>
            </div>
            <form onSubmit={handleNewDeal}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">チャネル</label>
                  <select className="form-control" value={newDeal.channel} onChange={e => setNewDeal({ ...newDeal, channel: e.target.value })}>
                    <option value="web">Web</option><option value="line">LINE</option><option value="phone">電話</option><option value="web_form">Webフォーム</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">担当校舎</label>
                  <select className="form-control" value={newDeal.assignedSchool} onChange={e => setNewDeal({ ...newDeal, assignedSchool: e.target.value })}>
                    <option>渋谷校</option><option>新宿校</option><option>池袋校</option><option>品川校</option>
                  </select>
                </div>
                <div className="form-group"><label className="form-label">担当スタッフ</label><input className="form-control" value={newDeal.assignedStaff} onChange={e => setNewDeal({ ...newDeal, assignedStaff: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">メモ</label><textarea className="form-control" rows={3} value={newDeal.notes} onChange={e => setNewDeal({ ...newDeal, notes: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowNewDeal(false)}>キャンセル</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '保存中...' : '追加'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}