import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import Sidebar from '../shared/Sidebar';
import { Users, Ban, CheckCircle, XCircle, Shield, Search, Sun, Moon } from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  // Theme State
  const [theme, setTheme] = useState('dark');
  const isDark = theme === 'dark';

  const themeColors = {
    isDark: isDark,
    bg: isDark ? '#050a14' : '#E5E1DA',
    card: isDark ? '#0a1628' : '#D1C9BC',
    border: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)',
    textPrimary: isDark ? '#ffffff' : '#3D3D3D',
    textSecondary: isDark ? '#8899aa' : '#5D5D5D',
    textMuted: isDark ? '#556677' : '#7D7D7D',
    rowBg: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.03)',
    accent: '#00d4ff'
  };

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    try {
      const res = await adminApi.getAllUsers();
      setUsers(res.data || []);
    } catch (_) {}
    setLoading(false);
  };

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const handleBlock = async (username) => {
    const reason = prompt(`Reason for blocking ${username}:`) || 'Manually blocked by admin';
    await adminApi.blockUser(username, reason);
    loadUsers();
  };

  const handleUnblock = async (username) => {
    await adminApi.unblockUser(username);
    loadUsers();
  };

  const filtered = users.filter(u => {
    const matchSearch = u.username.toLowerCase().includes(search.toLowerCase()) ||
                        u.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'ALL' || u.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div style={{ ...styles.layout, background: themeColors.bg }}>
      <Sidebar role="ADMIN" />
      <main style={styles.main}>
        <div style={styles.header}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 style={{ ...styles.title, color: themeColors.textPrimary }}>User Management</h1>
              <p style={{ ...styles.sub, color: themeColors.textSecondary }}>Manage and monitor platform actors</p>
            </div>
            <button onClick={toggleTheme} style={{
              ...styles.themeToggle,
              background: themeColors.card,
              color: themeColors.textPrimary,
              borderColor: themeColors.border
            }}>
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
              <span style={{ marginLeft: '8px' }}>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        <div style={styles.controls}>
          <div style={styles.searchWrap}>
            <Search size={15} color={themeColors.textMuted} style={styles.searchIcon} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search users..."
              style={{ 
                ...styles.searchInput, 
                background: themeColors.card, 
                color: themeColors.textPrimary,
                borderColor: themeColors.border 
              }}
            />
          </div>
          <div style={styles.filterBtns}>
            {['ALL', 'ACTIVE', 'BLOCKED'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{ 
                  ...styles.filterBtn, 
                  background: filter === f ? (isDark ? 'rgba(0, 212, 255, 0.1)' : '#C1B9AC') : themeColors.card,
                  borderColor: filter === f ? themeColors.accent : themeColors.border,
                  color: filter === f ? (isDark ? themeColors.accent : '#000') : themeColors.textSecondary
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div style={{ ...styles.table, background: themeColors.card, borderColor: themeColors.border }}>
          <div style={{ ...styles.tableHead, background: themeColors.rowBg, borderBottomColor: themeColors.border }}>
            <div style={{ ...styles.th, color: themeColors.textMuted }}>User</div>
            <div style={{ ...styles.th, color: themeColors.textMuted }}>Role</div>
            <div style={{ ...styles.th, color: themeColors.textMuted }}>Status</div>
            <div style={{ ...styles.th, color: themeColors.textMuted }}>Risk Score</div>
            <div style={{ ...styles.th, color: themeColors.textMuted }}>Last Login</div>
            <div style={{ ...styles.th, color: themeColors.textMuted }}>Actions</div>
          </div>
          
          {loading ? (
             <div style={{ padding: '40px', textAlign: 'center', color: themeColors.textMuted }}>Loading users...</div>
          ) : filtered.map(u => (
            <div key={u.id} style={{ ...styles.tableRow, borderBottomColor: themeColors.border }}>
              <div>
                <div style={{ ...styles.uName, color: themeColors.textPrimary }}>{u.username}</div>
                <div style={{ ...styles.uEmail, color: themeColors.textMuted }}>{u.email}</div>
              </div>
              <div style={{ ...styles.roleBadge, color: u.role === 'ADMIN' ? '#aa88ff' : '#00d4ff' }}>
                {u.role === 'ADMIN' ? <Shield size={12} /> : <Users size={12} />}
                {u.role}
              </div>
              <div>
                <div style={{
                  ...styles.statusBadge,
                  background: u.status === 'ACTIVE' ? '#22cc7720' : '#ff444420',
                  color: u.status === 'ACTIVE' ? (isDark ? '#22cc77' : '#1a8a4f') : '#ff4444'
                }}>
                  {u.status === 'ACTIVE' ? <CheckCircle size={11} /> : <XCircle size={11} />}
                  {u.status}
                </div>
              </div>
              <div style={{ color: getRiskColor(u.riskScore, isDark), fontSize: '13px', fontWeight: '600' }}>
                {((u.riskScore || 0) * 100).toFixed(0)}%
              </div>
              <div style={{ ...styles.date, color: themeColors.textSecondary }}>
                {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
              </div>
              <div>
                {u.role !== 'ADMIN' && (
                  u.status === 'BLOCKED' ? (
                    <button onClick={() => handleUnblock(u.username)} style={styles.unblockBtn}>
                      <CheckCircle size={12} /> Unblock
                    </button>
                  ) : (
                    <button onClick={() => handleBlock(u.username)} style={styles.blockBtn}>
                      <Ban size={12} /> Block
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
          {!loading && filtered.length === 0 && (
             <div style={{ padding: '40px', textAlign: 'center', color: themeColors.textMuted }}>No users found.</div>
          )}
        </div>
      </main>
    </div>
  );
};

const getRiskColor = (score, isDark) => {
  if (!score || score < 0.3) return isDark ? '#22cc77' : '#1a8a4f';
  if (score < 0.6) return '#ffaa00';
  return '#ff4444';
};

const styles = {
  layout: { display: 'flex', minHeight: '100vh', fontFamily: "'JetBrains Mono', monospace", transition: 'all 0.3s ease' },
  main: { flex: 1, padding: '28px', overflow: 'auto' },
  header: { marginBottom: '24px' },
  title: { fontSize: '22px', fontWeight: '700', margin: 0 },
  sub: { fontSize: '12px', margin: '4px 0 0 0' },
  themeToggle: { 
    display: 'flex', alignItems: 'center', padding: '6px 14px', borderRadius: '8px', 
    border: '1px solid', cursor: 'pointer', fontSize: '11px', fontWeight: '600', fontFamily: 'inherit'
  },
  controls: { display: 'flex', gap: '16px', marginBottom: '20px', alignItems: 'center' },
  searchWrap: { position: 'relative', flex: 1, maxWidth: '320px' },
  searchIcon: { position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' },
  searchInput: { width: '100%', border: '1px solid', borderRadius: '8px', padding: '10px 10px 10px 36px', fontSize: '13px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' },
  filterBtns: { display: 'flex', gap: '6px' },
  filterBtn: { border: '1px solid', borderRadius: '6px', padding: '8px 14px', fontSize: '11px', fontFamily: 'inherit', cursor: 'pointer', letterSpacing: '0.08em' },
  table: { border: '1px solid', borderRadius: '12px', overflow: 'hidden' },
  tableHead: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1.2fr', padding: '14px 20px', borderBottom: '1px solid' },
  th: { fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase' },
  tableRow: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1.2fr', padding: '14px 20px', borderBottom: '1px solid', alignItems: 'center' },
  uName: { fontSize: '13px', fontWeight: '600' },
  uEmail: { fontSize: '11px' },
  roleBadge: { display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: '600' },
  statusBadge: { display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 10px', borderRadius: '12px', fontSize: '10px', fontWeight: '700' },
  date: { fontSize: '11px' },
  blockBtn: { display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.2)', borderRadius: '6px', padding: '5px 12px', color: '#ff6666', fontSize: '11px', fontFamily: 'inherit', cursor: 'pointer' },
  unblockBtn: { display: 'flex', alignItems: 'center', gap: '4px', background: 'rgba(34,204,119,0.1)', border: '1px solid rgba(34,204,119,0.2)', borderRadius: '6px', padding: '5px 12px', color: '#22cc77', fontSize: '11px', fontFamily: 'inherit', cursor: 'pointer' },
};

export default AdminUsers;