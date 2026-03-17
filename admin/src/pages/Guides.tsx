import React, { useEffect, useState } from 'react';
import { adminApi } from '../services/api';

const s = {
  page: { padding: 32 } as React.CSSProperties,
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 } as React.CSSProperties,
  title: { fontSize: 24, fontWeight: 800 } as React.CSSProperties,
  btn: { backgroundColor: '#00BFA5', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, fontSize: 14 } as React.CSSProperties,
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 } as React.CSSProperties,
  card: { backgroundColor: '#13131f', borderRadius: 16, padding: 20, border: '1px solid #2a2a3e' } as React.CSSProperties,
  cardTitle: { fontWeight: 700, marginBottom: 8, fontSize: 15 } as React.CSSProperties,
  modal: {
    position: 'fixed' as const, inset: 0, backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000,
  },
  modalBox: {
    backgroundColor: '#13131f', borderRadius: 20, padding: 32,
    width: 560, maxHeight: '90vh', overflowY: 'auto' as const, border: '1px solid #2a2a3e',
  },
  input: {
    width: '100%', backgroundColor: '#0a0a0f', border: '1px solid #2a2a3e',
    borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14,
    outline: 'none', marginBottom: 12,
  } as React.CSSProperties,
  textarea: {
    width: '100%', backgroundColor: '#0a0a0f', border: '1px solid #2a2a3e',
    borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14,
    outline: 'none', marginBottom: 12, minHeight: 200, resize: 'vertical' as const,
  } as React.CSSProperties,
  select: {
    width: '100%', backgroundColor: '#0a0a0f', border: '1px solid #2a2a3e',
    borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', marginBottom: 12,
  } as React.CSSProperties,
  label: { color: '#9ca3af', fontSize: 12, fontWeight: 600, marginBottom: 4, display: 'block' } as React.CSSProperties,
  btnRow: { display: 'flex', gap: 12, marginTop: 8 } as React.CSSProperties,
  saveBtn: { backgroundColor: '#00BFA5', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 24px', fontWeight: 700, fontSize: 14, flex: 1 } as React.CSSProperties,
  cancelBtn: { backgroundColor: '#2a2a3e', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 24px', fontWeight: 700, fontSize: 14 } as React.CSSProperties,
};

const EMPTY_GUIDE = { title: '', content: '', category: 'Basics', tier: 'basic', readTime: 5, tags: '' };

export default function Guides() {
  const [guides, setGuides] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY_GUIDE);

  useEffect(() => { load(); }, []);

  async function load() {
    const data = await adminApi.getGuides().catch(() => []);
    setGuides(data);
  }

  function openNew() { setForm(EMPTY_GUIDE); setEditing('new'); }
  function openEdit(guide: any) {
    setForm({ ...guide, tags: Array.isArray(guide.tags) ? guide.tags.join(', ') : guide.tags });
    setEditing(guide.id);
  }

  async function save() {
    const data = { ...form, tags: form.tags.split(',').map((t: string) => t.trim()).filter(Boolean), readTime: Number(form.readTime) };
    if (editing === 'new') {
      await adminApi.createGuide(data);
    } else {
      await adminApi.updateGuide(editing, data);
    }
    setEditing(null);
    load();
  }

  async function del(id: string) {
    if (!confirm('Delete this guide?')) return;
    await adminApi.deleteGuide(id);
    load();
  }

  const tierColors: Record<string, string> = { basic: '#10b981', invite_boost: '#f59e0b', pro: '#00BFA5' };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.title}>Guides ({guides.length})</div>
        <button style={s.btn} onClick={openNew}>+ Add Guide</button>
      </div>

      <div style={s.grid}>
        {guides.map((guide) => (
          <div key={guide.id} style={s.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ color: tierColors[guide.tier] || '#fff', fontSize: 11, fontWeight: 700 }}>
                {guide.tier?.toUpperCase()} · {guide.category}
              </span>
              <span style={{ color: '#6b7280', fontSize: 11 }}>{guide.readTime} min</span>
            </div>
            <div style={s.cardTitle}>{guide.title}</div>
            <div style={{ color: '#6b7280', fontSize: 12, marginBottom: 12 }}>
              {Array.isArray(guide.tags) ? guide.tags.join(', ') : guide.tags}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                style={{ backgroundColor: '#1a1a2e', border: '1px solid #2a2a3e', color: '#fff', borderRadius: 8, padding: '6px 14px', fontSize: 12 }}
                onClick={() => openEdit(guide)}
              >Edit</button>
              <button
                style={{ backgroundColor: '#2a1616', border: '1px solid #3a2020', color: '#ef4444', borderRadius: 8, padding: '6px 14px', fontSize: 12 }}
                onClick={() => del(guide.id)}
              >Delete</button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div style={s.modal} onClick={() => setEditing(null)}>
          <div style={s.modalBox} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 20 }}>
              {editing === 'new' ? 'New Guide' : 'Edit Guide'}
            </div>

            <label style={s.label}>Title</label>
            <input style={s.input} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Guide title" />

            <label style={s.label}>Category</label>
            <select style={s.select} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {['Basics', 'Grooming', 'Face', 'Style', 'Fitness', 'Lifestyle', 'Mindset', 'Nutrition'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <label style={s.label}>Access Tier</label>
            <select style={s.select} value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
              <option value="basic">Basic (Free)</option>
              <option value="invite_boost">Invite Boost</option>
              <option value="pro">Pro</option>
            </select>

            <label style={s.label}>Read Time (minutes)</label>
            <input style={s.input} type="number" value={form.readTime} onChange={(e) => setForm({ ...form, readTime: e.target.value })} />

            <label style={s.label}>Tags (comma-separated)</label>
            <input style={s.input} value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="skincare, grooming, face" />

            <label style={s.label}>Content (Markdown)</label>
            <textarea style={s.textarea} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write guide content here..." />

            <div style={s.btnRow}>
              <button style={s.cancelBtn} onClick={() => setEditing(null)}>Cancel</button>
              <button style={s.saveBtn} onClick={save}>Save Guide</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
