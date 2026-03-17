import React, { useEffect, useState } from 'react';
import { adminApi } from '../services/api';

const s = {
  page: { padding: 32 } as React.CSSProperties,
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 } as React.CSSProperties,
  title: { fontSize: 24, fontWeight: 800 } as React.CSSProperties,
  btn: { backgroundColor: '#00BFA5', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, fontSize: 14 } as React.CSSProperties,
  table: { width: '100%', borderCollapse: 'collapse' as const, backgroundColor: '#13131f', borderRadius: 16, overflow: 'hidden', border: '1px solid #2a2a3e' },
  th: { textAlign: 'left' as const, padding: '12px 16px', color: '#6b7280', fontSize: 12, fontWeight: 600, borderBottom: '1px solid #2a2a3e' },
  td: { padding: '12px 16px', fontSize: 13, borderBottom: '1px solid #16162a' },
  modal: { position: 'fixed' as const, inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalBox: { backgroundColor: '#13131f', borderRadius: 20, padding: 32, width: 440, border: '1px solid #2a2a3e' },
  input: { width: '100%', backgroundColor: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', marginBottom: 12 } as React.CSSProperties,
  select: { width: '100%', backgroundColor: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', marginBottom: 12 } as React.CSSProperties,
  label: { color: '#9ca3af', fontSize: 12, fontWeight: 600, marginBottom: 4, display: 'block' } as React.CSSProperties,
};

const EMPTY = { code: '', type: 'percent', value: '', maxUses: 100, expiresAt: '' };

export default function Promos() {
  const [promos, setPromos] = useState<any[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState<any>(EMPTY);

  useEffect(() => { load(); }, []);

  async function load() {
    const data = await adminApi.getPromos().catch(() => []);
    setPromos(data);
  }

  async function save() {
    await adminApi.createPromo({ ...form, value: Number(form.value), maxUses: Number(form.maxUses) });
    setShowNew(false);
    setForm(EMPTY);
    load();
  }

  async function toggle(id: string, active: boolean) {
    await adminApi.updatePromo(id, { active });
    load();
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.title}>Promo Codes ({promos.length})</div>
        <button style={s.btn} onClick={() => setShowNew(true)}>+ Create Promo</button>
      </div>

      <table style={s.table}>
        <thead>
          <tr>
            {['Code', 'Type', 'Value', 'Used', 'Max', 'Expires', 'Active', 'Actions'].map((h) => (
              <th key={h} style={s.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {promos.map((p) => (
            <tr key={p.id}>
              <td style={{ ...s.td, fontWeight: 700, letterSpacing: 1, color: '#00BFA5' }}>{p.code}</td>
              <td style={s.td}>{p.type}</td>
              <td style={s.td}>{p.type === 'percent' ? `${p.value}%` : `$${p.value}`}</td>
              <td style={s.td}>{p.usedCount}</td>
              <td style={s.td}>{p.maxUses}</td>
              <td style={{ ...s.td, color: '#6b7280' }}>
                {p.expiresAt ? new Date(p.expiresAt).toLocaleDateString() : 'Never'}
              </td>
              <td style={s.td}>
                <span style={{ color: p.active ? '#10b981' : '#ef4444', fontWeight: 700 }}>
                  {p.active ? 'Active' : 'Disabled'}
                </span>
              </td>
              <td style={s.td}>
                <button
                  style={{ backgroundColor: '#1a1a2e', border: '1px solid #2a2a3e', color: '#fff', borderRadius: 6, padding: '4px 12px', fontSize: 12 }}
                  onClick={() => toggle(p.id, !p.active)}
                >
                  {p.active ? 'Disable' : 'Enable'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showNew && (
        <div style={s.modal} onClick={() => setShowNew(false)}>
          <div style={s.modalBox} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 20 }}>Create Promo Code</div>

            <label style={s.label}>Code</label>
            <input style={s.input} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="SUMMER20" />

            <label style={s.label}>Type</label>
            <select style={s.select} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="percent">Percent Off (%)</option>
              <option value="amount">Amount Off ($)</option>
            </select>

            <label style={s.label}>Value ({form.type === 'percent' ? '%' : '$'})</label>
            <input style={s.input} type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder={form.type === 'percent' ? '20' : '5.00'} />

            <label style={s.label}>Max Uses</label>
            <input style={s.input} type="number" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} />

            <label style={s.label}>Expiry Date (optional)</label>
            <input style={s.input} type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />

            <div style={{ display: 'flex', gap: 12 }}>
              <button style={{ backgroundColor: '#2a2a3e', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, fontSize: 14 }} onClick={() => setShowNew(false)}>Cancel</button>
              <button style={{ backgroundColor: '#00BFA5', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 24px', fontWeight: 700, fontSize: 14, flex: 1 }} onClick={save}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
