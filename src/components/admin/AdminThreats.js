import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import Sidebar from '../shared/Sidebar';
import { AlertTriangle, Zap, Clock, Sun, Moon } from 'lucide-react';

const severityColor = (s) => ({
  CRITICAL: '#ff2255', HIGH: '#ff6600', MEDIUM: '#ffaa00', LOW: '#00ccff'
}[s] || '#8899aa');

const AdminThreats = () => {
  const [threats, setThreats] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Theme State
  const [theme, setTheme] = useState('dark');
  const isDark = theme === 'dark';

  // Theme Object matching AdminDashboard
  const themeColors = {
    isDark: isDark,
    bg: isDark ? '#050a14' : '#E5E1DA', 
    card: isDark ? '#0a1628' : '#D1C9BC',
    border: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.1)',
    textPrimary: isDark ? '#ffffff' : '#3D3D3D',
    textSecondary: isDark ? '#8899aa' : '#5D5D5D',
    textMuted: isDark ? '#556677' : '#7D7D7D',
    rowBg: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.04)',
  };

  useEffect(() => { 
    loadThreats(); 
    const t = setInterval(loadThreats, 8000); 
    return () => clearInterval(t); 
  }, []);

  const loadThreats = async () => {
    try {
      const res = await adminApi.getThreats();
      setThreats(res.data || []);
    } catch (_) {}
    setLoading(false);
  };

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  return (
    <div style={{ ...styles.layout, background: themeColors.bg }}>
      <Sidebar role="ADMIN" />
      <main style={styles.main}>
        
        {/* Header with Theme Toggle */}
        <div style={styles.header}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 style={{ ...styles.title, color: themeColors.textPrimary }}>
                <AlertTriangle size={22} color="#ff8800" />
                Threat Intelligence
              </h1>
              <p style={{ ...styles.sub, color: themeColors.textSecondary }}>AI/ML detected security threats and anomalies</p>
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

        <div style={styles.grid}>
          {threats.length === 0 && !loading && (
            <div style={{ 
              ...styles.empty, 
              background: themeColors.card, 
              borderColor: isDark ? 'rgba(34,204,119,0.2)' : 'rgba(0,0,0,0.1)',
              color: isDark ? '#22cc77' : '#1a8a4f'
            }}>
              No threats detected recently
            </div>
          )}
          
          {threats.map(t => (
            <div key={t.id} style={{ 
              ...styles.threatCard, 
              background: themeColors.card,
              borderColor: `${severityColor(t.severity)}40` 
            }}>
              <div style={styles.cardHeader}>
                <div style={{ ...styles.severityTag, background: `${severityColor(t.severity)}15`, color: severityColor(t.severity) }}>
                  <Zap size={11} />
                  {t.severity}
                </div>
                <div style={styles.scoreCircle}>
                  <span style={{ color: severityColor(t.severity) }}>{Math.round(t.anomalyScore * 100)}%</span>
                </div>
              </div>

              <div style={{ ...styles.threatType, color: themeColors.textPrimary }}>
                {t.threatType?.replace(/_/g, ' ')}
              </div>
              <div style={{ ...styles.threatDesc, color: themeColors.textSecondary }}>
                {t.description}
              </div>

              <div style={{ ...styles.meta, background: themeColors.rowBg }}>
                <div style={styles.metaItem}>
                  <span style={{ ...styles.metaLabel, color: themeColors.textMuted }}>User</span>
                  <span style={{ ...styles.metaVal, color: themeColors.textPrimary }}>@{t.username}</span>
                </div>
                <div style={styles.metaItem}>
                  <span style={{ ...styles.metaLabel, color: themeColors.textMuted }}>IP</span>
                  <span style={{ ...styles.metaVal, color: themeColors.textPrimary }}>{t.ipAddress}</span>
                </div>
                <div style={styles.metaItem}>
                  <span style={{ ...styles.metaLabel, color: themeColors.textMuted }}>Action</span>
                  <span style={{ ...styles.metaVal, color: t.actionTaken ? '#22cc77' : '#ff4444', fontWeight: '700' }}>
                    {t.actionTaken ? 'User Blocked' : 'Monitored'}
                  </span>
                </div>
              </div>

              <div style={{ ...styles.time, color: themeColors.textMuted }}>
                <Clock size={11} />
                {new Date(t.detectedAt).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

const styles = {
  layout: { display: 'flex', minHeight: '100vh', fontFamily: "'JetBrains Mono', monospace", transition: 'background 0.3s ease' },
  main: { flex: 1, padding: '28px', overflow: 'auto' },
  header: { marginBottom: '28px' },
  title: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '22px', fontWeight: '700', margin: 0 },
  sub: { fontSize: '12px', margin: '4px 0 0 0' },
  themeToggle: { 
    display: 'flex', alignItems: 'center', padding: '6px 14px', borderRadius: '8px', 
    border: '1px solid', cursor: 'pointer', fontSize: '11px', fontWeight: '600', fontFamily: 'inherit'
  },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' },
  empty: { fontSize: '14px', textAlign: 'center', padding: '60px', gridColumn: '1/-1', borderRadius: '12px', border: '1px solid' },
  threatCard: { border: '1px solid', borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', transition: 'all 0.3s ease' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  severityTag: { display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', letterSpacing: '0.08em' },
  scoreCircle: { fontSize: '18px', fontWeight: '700' },
  threatType: { fontSize: '14px', fontWeight: '600' },
  threatDesc: { fontSize: '12px', lineHeight: 1.5 },
  meta: { display: 'flex', flexDirection: 'column', gap: '6px', borderRadius: '8px', padding: '12px' },
  metaItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  metaLabel: { fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em' },
  metaVal: { fontSize: '12px' },
  time: { display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px' },
};

export default AdminThreats;