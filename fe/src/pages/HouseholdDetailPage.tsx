import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { householdsApi } from '../api/households';
import { tasksApi } from '../api/tasks';

const typeIcon: Record<string, string> = { contact: '💬', task: '✅', line: '💚', phone: '📞', web_form: '🌐' };
const typeLabel: Record<string, string> = { line: 'LINE', phone: '電話', web_form: 'Webフォーム', email: 'メール' };

export default function HouseholdDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', dueDate: '', priority: 'normal', assignedTo: '' });
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) householdsApi.getOne(id).then(setData).finally(() => setLoading(false));
  }, [id]);

  const handleCompleteTask = async (taskId: string) => {
    await tasksApi.updateStatus(taskId, 'completed');
    if (id) householdsApi.getOne(id).then(setData);
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await tasksApi.create({ ...taskForm, householdId: id });
      setShowTaskModal(false);
      setTaskForm({ title: '', description: '', dueDate: '', priority: 'normal', assignedTo: '' });
      if (id) householdsApi.getOne(id).then(setData);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-container"><span className="spinner"></span> 読み込み中...</div>;
  if (!data) return <div className="empty-state"><h3>世帯が見つかりません</h3></div>;

  const parents: any[] = (data.parents || []).filter((p: any) => p && p.id);
  const students: any[] = (data.students || []).filter((s: any) => s && s.id);
  const deals: any[] = data.deals || [];
  const tasks: any[] = data.tasks || [];
  const timeline: any[] = data.timeline || [];

  const priorityColor: Record<string, string> = { urgent: 'badge-red', high: 'badge-yellow', normal: 'badge-blue', low: 'badge-gray' };
  const priorityLabel: Record<string, string> = { urgent: '緊急', high: '高', normal: '通常', low: '低' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <Link to="/households" style={{ color: '#6b7280', fontSize: 13 }}>← 世帯一覧</Link>
        <span style={{ color: '#d1d5db' }}>/</span>
        <span style={{ fontSize: 13, color: '#374151' }}>Household 360</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 300px', gap: 20 }}>
        {/* LEFT: Household Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Basic Info */}
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: '#374151' }}>🏠 世帯情報</h3>
            <InfoRow label="ブランド" value={data.brand} />
            <InfoRow label="校舎" value={data.school} />
            <InfoRow label="ステージ" value={data.lifecycle_stage} />
            <InfoRow label="登録日" value={new Date(data.created_at).toLocaleDateString('ja-JP')} />
          </div>

          {/* Parents */}
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>👨‍👩‍👧 保護者</h3>
            {parents.map((p: any) => (
              <div key={p.id} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid #f3f4f6' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</span>
                  <span className={`badge ${p.role === 'primary' ? 'badge-blue' : 'badge-gray'}`} style={{ fontSize: 10 }}>
                    {p.role === 'primary' ? '主保護者' : '副保護者'}
                  </span>
                </div>
                {p.email && <div style={{ fontSize: 12, color: '#6b7280' }}>✉️ {p.email}</div>}
                {p.phone && <div style={{ fontSize: 12, color: '#6b7280' }}>📞 {p.phone}</div>}
                {p.lineId && <div style={{ fontSize: 12, color: '#16a34a' }}>💚 LINE連携済み</div>}
              </div>
            ))}
            {!parents.length && <div style={{ color: '#9ca3af', fontSize: 13 }}>保護者情報なし</div>}
          </div>

          {/* Students */}
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>🎓 生徒</h3>
            {students.map((s: any) => (
              <div key={s.id} style={{ marginBottom: 10 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>{s.grade} / {s.brand}</div>
                <span className={`badge ${s.status === 'enrolled' ? 'badge-green' : s.status === 'trial' ? 'badge-yellow' : 'badge-blue'}`} style={{ fontSize: 10, marginTop: 4 }}>
                  {s.status === 'enrolled' ? '在籍中' : s.status === 'trial' ? '体験中' : 'リード'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* CENTER: Timeline */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>📅 タイムライン</h3>

          {/* Deals summary */}
          {deals.map((deal: any) => (
            <div key={deal.id} style={{ background: '#f8fafc', borderRadius: 8, padding: 12, marginBottom: 12, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontWeight: 600, fontSize: 13 }}>案件</span>
                <span className={`badge ${deal.status === 'enrollment' ? 'badge-green' : deal.status === 'trial' ? 'badge-yellow' : deal.status === 'lost' ? 'badge-red' : 'badge-blue'}`}>
                  {deal.status === 'enrollment' ? '入塾' : deal.status === 'trial' ? '体験' : deal.status === 'lost' ? '失注' : 'リード'}
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>チャネル: {typeLabel[deal.channel] || deal.channel}</div>
              {deal.assigned_staff && <div style={{ fontSize: 12, color: '#6b7280' }}>担当: {deal.assigned_staff}</div>}
              {deal.notes && <div style={{ fontSize: 12, color: '#374151', marginTop: 4 }}>{deal.notes}</div>}
            </div>
          ))}

          {/* Timeline events */}
          <div style={{ position: 'relative' }}>
            {timeline.map((event: any, i: number) => (
              <div key={event.id + i} style={{ display: 'flex', gap: 12, marginBottom: 16, position: 'relative' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: event.type === 'task' ? '#dbeafe' : '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
                  {event.type === 'task' ? '✅' : typeIcon[event.sub_type] || '💬'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: '#374151' }}>{event.content}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>
                    {event.staff_name && `${event.staff_name} · `}
                    {new Date(event.created_at).toLocaleString('ja-JP')}
                  </div>
                </div>
              </div>
            ))}
            {!timeline.length && <div className="empty-state"><p>コンタクト履歴がありません</p></div>}
          </div>
        </div>

        {/* RIGHT: Tasks & Alerts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700 }}>✅ タスク</h3>
              <button className="btn btn-primary btn-sm" onClick={() => setShowTaskModal(true)}>＋ 追加</button>
            </div>
            {tasks.filter((t: any) => t.status !== 'completed').map((task: any) => (
              <div key={task.id} style={{ padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{task.title}</div>
                    {task.description && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{task.description}</div>}
                    <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                      <span className={`badge ${priorityColor[task.priority] || 'badge-gray'}`} style={{ fontSize: 10 }}>{priorityLabel[task.priority]}</span>
                      {task.due_date && <span style={{ fontSize: 11, color: '#9ca3af' }}>{new Date(task.due_date).toLocaleDateString('ja-JP')}</span>}
                    </div>
                  </div>
                  <button className="btn btn-success btn-sm" onClick={() => handleCompleteTask(task.id)} style={{ fontSize: 11, padding: '3px 8px' }}>完了</button>
                </div>
              </div>
            ))}
            {!tasks.filter((t: any) => t.status !== 'completed').length && (
              <div style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>タスクなし</div>
            )}
          </div>
        </div>
      </div>

      {/* Add Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>タスク追加</h3>
              <button onClick={() => setShowTaskModal(false)} style={{ background: 'none', border: 'none', fontSize: 20, color: '#6b7280' }}>×</button>
            </div>
            <form onSubmit={handleAddTask}>
              <div className="modal-body">
                <div className="form-group"><label className="form-label">タイトル *</label><input className="form-control" required value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">詳細</label><textarea className="form-control" rows={2} value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">優先度</label>
                    <select className="form-control" value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                      <option value="urgent">緊急</option><option value="high">高</option><option value="normal">通常</option><option value="low">低</option>
                    </select>
                  </div>
                  <div className="form-group"><label className="form-label">期限</label><input className="form-control" type="date" value={taskForm.dueDate} onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} /></div>
                </div>
                <div className="form-group"><label className="form-label">担当者</label><input className="form-control" value={taskForm.assignedTo} onChange={e => setTaskForm({ ...taskForm, assignedTo: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>キャンセル</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '保存中...' : '保存'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f9fafb', fontSize: 13 }}>
      <span style={{ color: '#6b7280' }}>{label}</span>
      <span style={{ fontWeight: 500, color: '#374151' }}>{value}</span>
    </div>
  );
}