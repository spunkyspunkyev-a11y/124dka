import React, { useEffect, useState } from 'react';
import { adminApi } from '../services/api';

const s = {
  page: { padding: 32 } as React.CSSProperties,
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 } as React.CSSProperties,
  title: { fontSize: 24, fontWeight: 800 } as React.CSSProperties,
  btn: { backgroundColor: '#00BFA5', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, fontSize: 14 } as React.CSSProperties,
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 } as React.CSSProperties,
  card: { backgroundColor: '#13131f', borderRadius: 16, padding: 20, border: '1px solid #2a2a3e' } as React.CSSProperties,
  modal: { position: 'fixed' as const, inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalBox: { backgroundColor: '#13131f', borderRadius: 20, padding: 32, width: 440, border: '1px solid #2a2a3e' },
  input: { width: '100%', backgroundColor: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', marginBottom: 12 } as React.CSSProperties,
  select: { width: '100%', backgroundColor: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', marginBottom: 12 } as React.CSSProperties,
  label: { color: '#9ca3af', fontSize: 12, fontWeight: 600, marginBottom: 4, display: 'block' } as React.CSSProperties,
};

const EMPTY = { title: '', description: '', points: 10, icon: '✅', category: 'fitness' };
const CAT_COLORS: Record<string, string> = { fitness: '#00BFA5', nutrition: '#10b981', grooming: '#8b5cf6', sleep: '#3b82f6', mindset: '#f59e0b' };

export default function Tasks() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<any>(EMPTY);

  useEffect(() => { load(); }, []);

  async function load() {
    const data = await adminApi.getTasks().catch(() => []);
    setTasks(data);
  }

  async function save() {
    if (editing === 'new') {
      await adminApi.createTask({ ...form, points: Number(form.points) });
    } else {
      await adminApi.updateTask(editing!, { ...form, points: Number(form.points) });
    }
    setEditing(null);
    load();
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.title}>Daily Tasks ({tasks.length})</div>
        <button style={s.btn} onClick={() => { setForm(EMPTY); setEditing('new'); }}>+ Add Task</button>
      </div>

      <div style={s.grid}>
        {tasks.map((task) => (
          <div key={task.id} style={s.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 24 }}>{task.icon}</span>
              <span style={{ color: CAT_COLORS[task.category] || '#fff', fontSize: 11, fontWeight: 700 }}>
                {task.category} · +{task.points}pts
              </span>
            </div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{task.title}</div>
            <div style={{ color: '#6b7280', fontSize: 12, marginBottom: 12 }}>{task.description}</div>
            <button
              style={{ backgroundColor: '#1a1a2e', border: '1px solid #2a2a3e', color: '#fff', borderRadius: 8, padding: '6px 14px', fontSize: 12 }}
              onClick={() => { setForm(task); setEditing(task.id); }}
            >Edit</button>
          </div>
        ))}
      </div>

      {editing && (
        <div style={s.modal} onClick={() => setEditing(null)}>
          <div style={s.modalBox} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 20 }}>
              {editing === 'new' ? 'New Task' : 'Edit Task'}
            </div>
            <label style={s.label}>Icon (emoji)</label>
            <input style={s.input} value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
            <label style={s.label}>Title</label>
            <input style={s.input} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <label style={s.label}>Description</label>
            <input style={s.input} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <label style={s.label}>Points</label>
            <input style={s.input} type="number" value={form.points} onChange={(e) => setForm({ ...form, points: e.target.value })} />
            <label style={s.label}>Category</label>
            <select style={s.select} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {['fitness', 'nutrition', 'grooming', 'sleep', 'mindset'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <div style={{ display: 'flex', gap: 12 }}>
              <button style={{ backgroundColor: '#2a2a3e', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, fontSize: 14 }} onClick={() => setEditing(null)}>Cancel</button>
              <button style={{ backgroundColor: '#00BFA5', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 24px', fontWeight: 700, fontSize: 14, flex: 1 }} onClick={save}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
