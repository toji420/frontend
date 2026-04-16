import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import Sidebar from '../shared/Sidebar';
import {
  Shield, Users, AlertTriangle, Activity, TrendingUp,
  Ban, CheckCircle, XCircle, Clock, Zap, Sun, Moon
} from 'lucide-react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const StatCard = ({ icon: Icon, label, value, color, sub, themeColors }) => (
  <div style={{ 
    ...styles.statCard, 
    background: themeColors.card,
    borderColor: themeColors.isDark ? `${color}30` : `${color}60`,
  }}>
    <div style={{ ...styles.statIcon, background: `${color}15`, color }}>
      <Icon size={20} />
    </div>
    <div style={styles.statBody}>
      <div style={{ ...styles.statValue, color: themeColors.isDark ? color : themeColors.textPrimary }}>{value}</div>
      <div style={{ ...styles.statLabel, color: themeColors.textSecondary }}>{label}</div>
      {sub && <div style={{ ...styles.statSub, color: themeColors.textMuted }}>{sub}</div>}
    </div>
  </div>
);

const AdminDashboard = () => {
  const [theme, setTheme] = useState('dark');
  const [stats, setStats] = useState(null);
  const [threats, setThreats] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const themeColors = {
    isDark: theme === 'dark',
    // Muted Sandstone/Grey for Light mode to prevent eye strain
    bg: theme === 'dark' ? '#050a14' : '#E5E1DA', 
    card: theme === 'dark' ? '#0a1628' : '#D1C9BC',
    border: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.1)',
    textPrimary: theme === 'dark' ? '#ffffff' : '#3D3D3D',
    textSecondary: theme === 'dark' ? '#8899aa' : '#5D5D5D',
    textMuted: theme === 'dark' ? '#556677' : '#7D7D7D',
    rowBg: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.04)',
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, threatsRes, usersRes] = await Promise.all([
        adminApi.getDashboardStats(),
        adminApi.getRecentThreats(),
        adminApi.getAllUsers(),
      ]);
      setStats(statsRes.data);
      setThreats(threatsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (_) {}
    setLoading(false);
  };

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const getSeverityColor = (s) => ({
    CRITICAL: '#ff2255', HIGH: '#ff6600', MEDIUM: '#ffaa00', LOW: '#00ccff'
  }[s] || '#8899aa');

  if (loading) return (
    <div style={{ ...styles.layout, background: themeColors.bg }}>
      <Sidebar role="ADMIN" />
      <div style={styles.loadingMain}>
        <div style={{ ...styles.loadingText, color: '#00d4ff' }}>Loading security intelligence...</div>
      </div>
    </div>
  );

  return (
    <div style={{ ...styles.layout, background: themeColors.bg }}>
      <Sidebar role="ADMIN" />
      <main style={styles.main}>
        <div style={styles.header}>
          <div>
            <h1 style={{ ...styles.pageTitle, color: themeColors.textPrimary }}>Security Dashboard</h1>
            <p style={{ ...styles.pageDesc, color: themeColors.textSecondary }}>Real-time threat monitoring & policy enforcement</p>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button onClick={toggleTheme} style={{
              ...styles.themeToggle,
              background: themeColors.card,
              color: themeColors.textPrimary,
              borderColor: themeColors.border
            }}>
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              <span style={{ marginLeft: '8px' }}>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <div style={styles.liveIndicator}>
              <span style={styles.liveDot} />
              <span style={styles.liveText}>LIVE</span>
            </div>
          </div>
        </div>

        <div style={styles.statsGrid}>
          <StatCard themeColors={themeColors} icon={Users} label="Total Users" value={stats?.totalUsers || 0} color="#00d4ff" />
          <StatCard themeColors={themeColors} icon={CheckCircle} label="Active Users" value={stats?.activeUsers || 0} color="#22cc77" />
          <StatCard themeColors={themeColors} icon={Ban} label="Blocked Users" value={stats?.blockedUsers || 0} color="#ff4444" sub="Auto-blocked" />
          <StatCard themeColors={themeColors} icon={AlertTriangle} label="Threats Today" value={stats?.threatsToday || 0} color="#ff8800" />
          <StatCard themeColors={themeColors} icon={Zap} label="Active Threats" value={stats?.activeThreats || 0} color="#ff2255" sub="Last 1hr" />
          <StatCard themeColors={themeColors} icon={Activity} label="Total Threats" value={stats?.totalThreats || 0} color="#aa88ff" />
        </div>

        <div style={styles.chartsRow}>
          <div style={{ ...styles.chartCard, background: themeColors.card, borderColor: themeColors.border }}>
            <h3 style={{ ...styles.chartTitle, color: themeColors.textPrimary }}>Anomaly Score Timeline</h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={threats.slice(0, 10).reverse().map((t, i) => ({ name: i, score: Math.round(t.anomalyScore * 100) }))}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff4444" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#ff4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis hide /> <YAxis domain={[0, 100]} hide />
                <Tooltip contentStyle={{ background: themeColors.card, border: `1px solid ${themeColors.border}`, color: themeColors.textPrimary }} />
                <Area type="monotone" dataKey="score" stroke="#ff4444" fill="url(#scoreGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div style={{ ...styles.chartCard, background: themeColors.card, borderColor: themeColors.border }}>
            <h3 style={{ ...styles.chartTitle, color: themeColors.textPrimary }}>User Distribution</h3>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={[
                    { name: 'Users', value: users.filter(u => u.role === 'USER').length },
                    { name: 'Admins', value: users.filter(u => u.role === 'ADMIN').length },
                  ]} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value">
                  <Cell fill="#00d4ff" />
                  <Cell fill="#aa88ff" />
                </Pie>
                <Tooltip contentStyle={{ background: themeColors.card, border: `1px solid ${themeColors.border}`, borderRadius: '8px', color: themeColors.textPrimary }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={styles.tablesRow}>
          <div style={{ ...styles.tableCard, background: themeColors.card, borderColor: themeColors.border }}>
            <h3 style={{ ...styles.tableTitle, color: themeColors.textPrimary }}>
              <AlertTriangle size={16} color="#ff8800" /> Recent Threats
            </h3>
            <div style={styles.tableBody}>
              {threats.slice(0, 8).map(t => (
                <div key={t.id} style={{ ...styles.threatRow, background: themeColors.rowBg }}>
                  <div style={{ ...styles.severityBadge, background: `${getSeverityColor(t.severity)}20`, color: getSeverityColor(t.severity) }}>
                    {t.severity}
                  </div>
                  <div style={styles.threatDetails}>
                    <div style={{ ...styles.threatType, color: themeColors.textPrimary }}>{t.threatType}</div>
                    <div style={{ ...styles.threatUser, color: themeColors.textSecondary }}>@{t.username}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...styles.tableCard, background: themeColors.card, borderColor: themeColors.border }}>
            <h3 style={{ ...styles.tableTitle, color: themeColors.textPrimary }}>
              <Users size={16} color="#00d4ff" /> User Management
            </h3>
            <div style={styles.tableBody}>
              {users.slice(0, 8).map(u => (
                <div key={u.id} style={{ ...styles.userRow, background: themeColors.rowBg }}>
                  <div>
                    <div style={{ ...styles.uName, color: themeColors.textPrimary }}>{u.username}</div>
                    <div style={{ ...styles.uRole, color: themeColors.textMuted }}>{u.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const styles = {
  layout: { display: 'flex', minHeight: '100vh', fontFamily: "'JetBrains Mono', monospace", transition: 'all 0.3s ease' },
  main: { flex: 1, padding: '28px', overflow: 'auto' },
  loadingMain: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: '14px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' },
  pageTitle: { fontSize: '22px', fontWeight: '700', margin: 0 },
  pageDesc: { fontSize: '12px', margin: '4px 0 0 0' },
  themeToggle: { 
    display: 'flex', alignItems: 'center', padding: '6px 14px', borderRadius: '8px', 
    border: '1px solid', cursor: 'pointer', fontSize: '11px', fontWeight: '600', fontFamily: 'inherit'
  },
  liveIndicator: { display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(34, 204, 119, 0.1)', border: '1px solid rgba(34,204,119,0.2)', borderRadius: '20px', padding: '6px 14px' },
  liveDot: { width: '8px', height: '8px', background: '#22cc77', borderRadius: '50%' },
  liveText: { color: '#22cc77', fontSize: '11px', fontWeight: '700' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '12px', marginBottom: '20px' },
  statCard: { border: '1px solid', borderRadius: '12px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' },
  statIcon: { padding: '10px', borderRadius: '8px', display: 'flex' },
  statValue: { fontSize: '22px', fontWeight: '700' },
  statLabel: { fontSize: '11px', marginTop: '2px' },
  statSub: { fontSize: '10px' },
  chartsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' },
  chartCard: { border: '1px solid', borderRadius: '12px', padding: '20px' },
  chartTitle: { fontSize: '13px', margin: '0 0 16px 0', fontWeight: '600' },
  tablesRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  tableCard: { border: '1px solid', borderRadius: '12px', padding: '20px' },
  tableTitle: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', margin: '0 0 16px 0', fontWeight: '600' },
  tableBody: { display: 'flex', flexDirection: 'column', gap: '8px' },
  threatRow: { display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', borderRadius: '8px' },
  severityBadge: { padding: '3px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: '700', minWidth: '64px', textAlign: 'center' },
  threatDetails: { flex: 1 },
  threatType: { fontSize: '12px' },
  threatUser: { fontSize: '11px' },
  userRow: { display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', borderRadius: '8px' },
  uName: { fontSize: '12px' },
  uRole: { fontSize: '10px' },
};

export default AdminDashboard;