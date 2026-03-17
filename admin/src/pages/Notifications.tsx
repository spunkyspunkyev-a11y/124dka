import React, { useState } from 'react';
import { adminApi } from '../services/api';

const s = {
  page: { padding: 32 } as React.CSSProperties,
  title: { fontSize: 24, fontWeight: 800, marginBottom: 8 } as React.CSSProperties,
  subtitle: { color: '#9ca3af', marginBottom: 32, fontSize: 14 } as React.CSSProperties,
  card: { backgroundColor: '#13131f', borderRadius: 20, padding: 32, border: '1px solid #2a2a3e', maxWidth: 560 } as React.CSSProperties,
  label: { color: '#9ca3af', fontSize: 12, fontWeight: 600, marginBottom: 6, display: 'block', letterSpacing: 0.5 } as React.CSSProperties,
  input: { width: '100%', backgroundColor: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', marginBottom: 20 } as React.CSSProperties,
  textarea: { width: '100%', backgroundColor: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', marginBottom: 20, minHeight: 100, resize: 'vertical' as const } as React.CSSProperties,
  select: { width: '100%', backgroundColor: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 14, outline: 'none', marginBottom: 20 } as React.CSSProperties,
  btn: { backgroundColor: '#00BFA5', color: '#fff', border: 'none', borderRadius: 12, padding: '12px 28px', fontWeight: 700, fontSize: 15, width: '100%' } as React.CSSProperties,
};

const TEMPLATES = [
  { title: '💧 Water Reminder', body: "Don't forget to drink water today! Stay hydrated for a leaner face." },
  { title: '🧘 Posture Check', body: 'Check your posture right now! Sit or stand tall.' },
  { title: '😴 Sleep Reminder', body: "It's time to wind down. Good sleep is your free upgrade." },
  { title: '✅ Daily Tasks', body: 'Your daily tasks are waiting! Complete them to earn points.' },
  { title: '💡 New Lux Tip', body: 'A new daily tip is available in your IQMaxx app!' },
];

export default function Notifications() {
  const [form, setForm] = useState({ title: '', body: '', type: 'all' });
  const [sent, setSent] = useState(false);

  async function send() {
    await adminApi.sendNotification(form);
    setSent(true);
    setTimeout(() => setSent(false), 3000);
    setForm({ title: '', body: '', type: 'all' });
  }

  return (
    <div style={s.page}>
      <div style={s.title}>Push Notifications</div>
      <div style={s.subtitle}>Send push notifications to all users or specific tiers</div>

      {/* Templates */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ color: '#9ca3af', fontSize: 12, fontWeight: 600, marginBottom: 12, letterSpacing: 0.5 }}>QUICK TEMPLATES</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {TEMPLATES.map((t, i) => (
            <button
              key={i}
              style={{ backgroundColor: '#1a1a2e', border: '1px solid #2a2a3e', color: '#9ca3af', borderRadius: 8, padding: '6px 14px', fontSize: 12, cursor: 'pointer' }}
              onClick={() => setForm({ ...form, title: t.title, body: t.body })}
            >
              {t.title}
            </button>
          ))}
        </div>
      </div>

      <div style={s.card}>
        <label style={s.label}>TITLE</label>
        <input style={s.input} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Notification title" />

        <label style={s.label}>MESSAGE</label>
        <textarea style={s.textarea} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Notification body text" />

        <label style={s.label}>TARGET AUDIENCE</label>
        <select style={s.select} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          <option value="all">All Users</option>
          <option value="pro">Pro Users Only</option>
          <option value="basic">Basic Users Only</option>
        </select>

        <button style={{ ...s.btn, opacity: (!form.title || !form.body) ? 0.5 : 1 }} onClick={send} disabled={!form.title || !form.body}>
          {sent ? '✓ Notification Sent!' : '🔔 Send Notification'}
        </button>
      </div>
    </div>
  );
}
