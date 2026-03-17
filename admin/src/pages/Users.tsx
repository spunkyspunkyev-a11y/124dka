import React, { useEffect, useState } from 'react';
import { adminApi } from '../services/api';

const s = {
  page: { padding: 32 } as React.CSSProperties,
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 } as React.CSSProperties,
  title: { fontSize: 24, fontWeight: 800 } as React.CSSProperties,
  search: {
    backgroundColor: '#13131f', border: '1px solid #2a2a3e',
    borderRadius: 8, padding: '8px 14px', color: '#fff', fontSize: 14,
    outline: 'none', width: 240,
  } as React.CSSProperties,
  filter: {
    backgroundColor: '#13131f', border: '1px solid #2a2a3e',
    borderRadius: 8, padding: '8px 14px', color: '#fff', fontSize: 14, outline: 'none',
  } as React.CSSProperties,
  table: { width: '100%', borderCollapse: 'collapse' as const, backgroundColor: '#13131f', borderRadius: 16, overflow: 'hidden', border: '1px solid #2a2a3e' },
  th: { textAlign: 'left' as const, padding: '12px 16px', color: '#6b7280', fontSize: 12, fontWeight: 600, borderBottom: '1px solid #2a2a3e' },
  td: { padding: '12px 16px', fontSize: 13, borderBottom: '1px solid #16162a' },
  tierSelect: { backgroundColor: '#1a1a2e', border: '1px solid #2a2a3e', borderRadius: 6, padding: '4px 8px', color: '#fff', fontSize: 12 },
};

const tierColors: Record<string, string> = { BASIC: '#6b7280', INVITE_BOOST: '#f59e0b', PRO: '#00BFA5' };

export default function Users() {
  const [data, setData] = useState<any>({ users: [], total: 0 });
  const [search, setSearch] = useState('');
  const [tier, setTier] = useState('');

  useEffect(() => {
    load();
  }, [search, tier]);

  async function load() {
    const params: any = {};
    if (search) params.search = search;
    if (tier) params.tier = tier;
    const result = await adminApi.getUsers(params).catch(() => ({ users: [] }));
    setData(result);
  }

  async function changeTier(userId: string, newTier: string) {
    await adminApi.updateUserTier(userId, newTier);
    load();
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.title}>Users ({data.total || 0})</div>
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            style={s.search}
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select style={s.filter} value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="">All Tiers</option>
            <option value="BASIC">Basic</option>
            <option value="INVITE_BOOST">Invite Boost</option>
            <option value="PRO">Pro</option>
          </select>
        </div>
      </div>

      <table style={s.table}>
        <thead>
          <tr>
            {['Name', 'Email', 'Tier', 'Country / IP', 'Invites', 'Points', 'Streak', 'Joined', 'Actions'].map((h) => (
              <th key={h} style={s.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.users?.map((user: any) => (
            <tr key={user.id}>
              <td style={s.td}>{user.name || '—'}</td>
              <td style={s.td}>{user.email}</td>
              <td style={s.td}>
                <span style={{ color: tierColors[user.tier], fontWeight: 700, fontSize: 12 }}>{user.tier}</span>
              </td>
              <td style={{ ...s.td, color: '#6b7280', fontSize: 11 }}>
                {user.country || '?'} / {user.ipAddress?.split(',')[0] || '?'}
              </td>
              <td style={s.td}>{user.inviteCount}</td>
              <td style={s.td}>{user.points}</td>
              <td style={s.td}>{user.streak}</td>
              <td style={{ ...s.td, color: '#6b7280', fontSize: 11 }}>{new Date(user.createdAt).toLocaleDateString()}</td>
              <td style={s.td}>
                <select
                  style={s.tierSelect}
                  value={user.tier}
                  onChange={(e) => changeTier(user.id, e.target.value)}
                >
                  <option value="BASIC">Basic</option>
                  <option value="INVITE_BOOST">Invite Boost</option>
                  <option value="PRO">Pro</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
