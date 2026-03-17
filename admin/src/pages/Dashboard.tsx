import React, { useEffect, useState } from 'react';
import { adminApi } from '../services/api';

const s = {
  page: { padding: 32 } as React.CSSProperties,
  title: { fontSize: 28, fontWeight: 800, marginBottom: 8 } as React.CSSProperties,
  subtitle: { color: '#9ca3af', marginBottom: 32, fontSize: 14 } as React.CSSProperties,
  grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 } as React.CSSProperties,
  card: {
    backgroundColor: '#13131f',
    borderRadius: 16,
    padding: '20px 24px',
    border: '1px solid #2a2a3e',
  } as React.CSSProperties,
  cardLabel: { color: '#6b7280', fontSize: 12, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' as const },
  cardValue: { fontSize: 36, fontWeight: 900, marginTop: 8 },
  table: { width: '100%', borderCollapse: 'collapse' as const },
  th: {
    textAlign: 'left' as const, padding: '10px 16px',
    color: '#6b7280', fontSize: 12, fontWeight: 600,
    borderBottom: '1px solid #2a2a3e', letterSpacing: 0.5,
  },
  td: { padding: '12px 16px', fontSize: 13, borderBottom: '1px solid #16162a' },
};

const tierColors: Record<string, string> = {
  BASIC: '#6b7280', INVITE_BOOST: '#f59e0b', PRO: '#00BFA5',
};

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    adminApi.getStats().then(setStats).catch(console.error);
  }, []);

  if (!stats) return <div style={s.page}>Loading...</div>;

  return (
    <div style={s.page}>
      <div style={s.title}>Dashboard</div>
      <div style={s.subtitle}>Overview of IQMaxx performance</div>

      <div style={s.grid}>
        {[
          { label: 'Total Users', value: stats.totalUsers, color: '#fff' },
          { label: 'Pro Users', value: stats.proUsers, color: '#00BFA5' },
          { label: 'Active Subs', value: stats.totalSubs, color: '#f59e0b' },
          { label: 'Conversion', value: `${stats.totalUsers ? Math.round((stats.proUsers / stats.totalUsers) * 100) : 0}%`, color: '#8b5cf6' },
        ].map((item, i) => (
          <div key={i} style={s.card}>
            <div style={s.cardLabel}>{item.label}</div>
            <div style={{ ...s.cardValue, color: item.color }}>{item.value}</div>
          </div>
        ))}
      </div>

      <div style={s.card}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Recent Users</div>
        <table style={s.table}>
          <thead>
            <tr>
              {['Name', 'Email', 'Tier', 'Country', 'Points', 'Joined'].map((h) => (
                <th key={h} style={s.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.recentUsers?.map((user: any) => (
              <tr key={user.id}>
                <td style={s.td}>{user.name || '—'}</td>
                <td style={s.td}>{user.email}</td>
                <td style={s.td}>
                  <span style={{ color: tierColors[user.tier] || '#fff', fontWeight: 700, fontSize: 12 }}>
                    {user.tier}
                  </span>
                </td>
                <td style={s.td}>{user.country || '—'}</td>
                <td style={s.td}>{user.points}</td>
                <td style={{ ...s.td, color: '#6b7280' }}>
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
