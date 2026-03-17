import React, { useEffect, useState } from 'react';
import { adminApi } from '../services/api';

const s = {
  page: { padding: 32 } as React.CSSProperties,
  title: { fontSize: 24, fontWeight: 800, marginBottom: 24 } as React.CSSProperties,
  table: { width: '100%', borderCollapse: 'collapse' as const, backgroundColor: '#13131f', borderRadius: 16, overflow: 'hidden', border: '1px solid #2a2a3e' },
  th: { textAlign: 'left' as const, padding: '12px 16px', color: '#6b7280', fontSize: 12, fontWeight: 600, borderBottom: '1px solid #2a2a3e' },
  td: { padding: '12px 16px', fontSize: 13, borderBottom: '1px solid #16162a' },
};

export default function Subscriptions() {
  const [subs, setSubs] = useState<any[]>([]);

  useEffect(() => {
    adminApi.getSubscriptions().then(setSubs).catch(() => setSubs([]));
  }, []);

  return (
    <div style={s.page}>
      <div style={s.title}>Subscriptions ({subs.length})</div>
      <table style={s.table}>
        <thead>
          <tr>
            {['User', 'Platform', 'Product', 'Status', 'IP Address', 'Country', 'Expires', 'Purchased'].map((h) => (
              <th key={h} style={s.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {subs.map((sub) => (
            <tr key={sub.id}>
              <td style={s.td}>
                <div>{sub.user?.name || '—'}</div>
                <div style={{ color: '#6b7280', fontSize: 11 }}>{sub.user?.email}</div>
              </td>
              <td style={s.td}>{sub.platform}</td>
              <td style={{ ...s.td, fontSize: 11, color: '#9ca3af' }}>{sub.productId}</td>
              <td style={s.td}>
                <span style={{ color: sub.status === 'active' ? '#10b981' : '#ef4444', fontWeight: 700 }}>
                  {sub.status}
                </span>
              </td>
              <td style={{ ...s.td, fontSize: 11, fontFamily: 'monospace', color: '#9ca3af' }}>
                {sub.ipAddress?.split(',')[0] || '—'}
              </td>
              <td style={s.td}>{sub.country || '—'}</td>
              <td style={{ ...s.td, color: '#6b7280', fontSize: 11 }}>
                {sub.expiresAt ? new Date(sub.expiresAt).toLocaleDateString() : '—'}
              </td>
              <td style={{ ...s.td, color: '#6b7280', fontSize: 11 }}>
                {new Date(sub.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
