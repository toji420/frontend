import React, { useState, useEffect, useRef } from "react";
import Sidebar from "../shared/Sidebar";
import { adminApi } from "../../services/api";
import { Sun, Moon, Search, RotateCcw } from "lucide-react";

export default function AdminApiLogs() {
  const [logs, setLogs] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Theme State matching AdminDashboard
  const [theme, setTheme] = useState('dark');
  const isDark = theme === 'dark';

  // Filters
  const [userFilter, setUserFilter]     = useState("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [threatFilter, setThreatFilter] = useState("ALL");
  const [endpointSearch, setEndpointSearch] = useState("");

  // Dropdown states
  const [dropdownOpen, setDropdownOpen]   = useState(false);
  const [showUserList, setShowUserList]   = useState(false);
  const [showAdminList, setShowAdminList] = useState(false);
  const dropdownRef = useRef(null);

  const [userList, setUserList]   = useState([]);
  const [adminList, setAdminList] = useState([]);

  // Theme Object directly from your AdminDashboard
  const themeColors = {
    isDark: isDark,
    bg: isDark ? '#050a14' : '#E5E1DA', 
    card: isDark ? '#0a1628' : '#D1C9BC',
    border: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.1)',
    textPrimary: isDark ? '#ffffff' : '#3D3D3D',
    textSecondary: isDark ? '#8899aa' : '#5D5D5D',
    textMuted: isDark ? '#556677' : '#7D7D7D',
    rowBg: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.04)',
    accent: '#00d4ff'
  };

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
        setShowUserList(false);
        setShowAdminList(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchLogs = async () => {
    try {
      setError(null);
      const res = await adminApi.getRecentLogs();
      const data = res.data || [];
      setLogs(data);

      const map = {};
      data.forEach((l) => { if (l.username) map[l.username] = l.userRole || "USER"; });
      setUserList(Object.keys(map).filter((u) => map[u] !== "ADMIN").sort());
      setAdminList(Object.keys(map).filter((u) => map[u] === "ADMIN").sort());
    } catch (err) {
      setError("Failed to sync with security gateway.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); const t = setInterval(fetchLogs, 10000); return () => clearInterval(t); }, []);

  useEffect(() => {
    let data = [...logs];
    if (userFilter !== "ALL") data = data.filter((l) => l.username === userFilter);
    if (endpointSearch) data = data.filter((l) =>
      (l.endpoint || "").toLowerCase().includes(endpointSearch.toLowerCase()) ||
      (l.ipAddress || "").toLowerCase().includes(endpointSearch.toLowerCase())
    );
    if (methodFilter !== "ALL") data = data.filter((l) => l.method === methodFilter);
    if (statusFilter === "2xx") data = data.filter((l) => l.statusCode >= 200 && l.statusCode < 300);
    if (statusFilter === "4xx") data = data.filter((l) => l.statusCode >= 400 && l.statusCode < 500);
    if (statusFilter === "5xx") data = data.filter((l) => l.statusCode >= 500);
    if (threatFilter === "THREAT") data = data.filter((l) => l.threatDetected);
    if (threatFilter === "CLEAN")  data = data.filter((l) => !l.threatDetected);
    setFiltered(data);
  }, [userFilter, endpointSearch, methodFilter, statusFilter, threatFilter, logs]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  const triggerLabel = userFilter !== "ALL" ? `@${userFilter}` : "Select User";

  const s = {
    page: { 
      display: "flex", minHeight: "100vh", 
      background: themeColors.bg, 
      fontFamily: "'JetBrains Mono', monospace", 
      transition: "all 0.3s ease",
      color: themeColors.textPrimary
    },
    main: { flex: 1, padding: "28px", overflowY: "auto" },
    header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" },
    title: { color: themeColors.textPrimary, fontSize: "22px", fontWeight: 700, margin: 0 },
    subtitle: { color: themeColors.textSecondary, fontSize: "12px", marginTop: "4px" },
    
    // Action Buttons
    actionBtn: { 
      display: 'flex', alignItems: 'center', gap: '8px',
      background: themeColors.card, border: `1px solid ${themeColors.border}`, 
      borderRadius: '8px', color: themeColors.textPrimary, padding: '8px 16px',
      cursor: 'pointer', fontSize: '11px', fontWeight: '600', fontFamily: 'inherit'
    },
    liveIndicator: { display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(34, 204, 119, 0.1)', border: '1px solid rgba(34,204,119,0.2)', borderRadius: '20px', padding: '6px 14px' },
    liveDot: { width: '8px', height: '8px', background: '#22cc77', borderRadius: '50%' },

    // Stats Grid
    statsRow: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "16px", marginBottom: "24px" },
    statCard: (color) => ({ 
      background: themeColors.card, 
      border: `1px solid ${isDark ? color + '30' : color + '60'}`, 
      borderRadius: "12px", padding: "16px", textAlign: "center" 
    }),
    statNum: (color) => ({ color: isDark ? color : themeColors.textPrimary, fontSize: "24px", fontWeight: 700 }),

    // Filter UI
    filtersRow: { display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap", alignItems: "flex-end" },
    filterLabel: { color: themeColors.textSecondary, fontSize: "10px", fontWeight: 600, marginBottom: '4px' },
    input: {
      background: themeColors.card, border: `1px solid ${themeColors.border}`,
      borderRadius: "8px", color: themeColors.textPrimary, padding: "10px 14px",
      fontSize: "12px", fontFamily: "inherit", outline: "none"
    },

    // Dropdown Panel
    panel: {
      position: "absolute", top: "calc(100% + 6px)", left: 0, zIndex: 200,
      background: themeColors.card, border: `1px solid ${themeColors.border}`,
      borderRadius: "10px", minWidth: "200px", boxShadow: "0 8px 32px rgba(0,0,0,0.2)", overflow: "hidden"
    },
    roleRow: (active) => ({
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 16px", cursor: "pointer",
      background: active ? themeColors.rowBg : "transparent",
      color: active ? themeColors.accent : themeColors.textPrimary,
      fontSize: "12px", fontWeight: 600, borderBottom: `1px solid ${themeColors.border}`
    }),

    // Table Styling
    tableWrap: { 
      background: themeColors.card, 
      border: `1px solid ${themeColors.border}`, 
      borderRadius: "12px", overflow: "hidden" 
    },
    table: { width: "100%", borderCollapse: "collapse" },
    th: { 
      padding: "14px 16px", textAlign: "left", 
      color: themeColors.textSecondary, fontSize: "11px", 
      fontWeight: 600, background: themeColors.rowBg 
    },
    td: { 
      padding: "12px 16px", color: themeColors.textPrimary, 
      fontSize: "12px", borderBottom: `1px solid ${themeColors.border}` 
    },
    tr: (threat) => ({
      background: threat ? 'rgba(255, 34, 85, 0.05)' : 'transparent',
      transition: 'background 0.2s'
    }),
    
    // Badges
    methodBadge: (m) => {
      const c = { GET:"#22cc77", POST:"#00d4ff", PUT:"#ff8800", DELETE:"#ff2255" }[m] || "#8899aa";
      return { background: `${c}15`, color: c, padding: "2px 8px", borderRadius: "4px", fontSize: "10px", fontWeight: 700, border: `1px solid ${c}30` };
    }
  };

  return (
    <div style={s.page}>
      <Sidebar role="ADMIN" />
      <div style={s.main}>
        
        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>API Access Logs</h1>
            <p style={s.subtitle}>Real-time traffic audit & security forensics</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={s.liveIndicator}>
              <span style={s.liveDot} />
              <span style={{ color: '#22cc77', fontSize: '11px', fontWeight: '700' }}>LIVE</span>
            </div>
            <button style={s.actionBtn} onClick={fetchLogs}>
              <RotateCcw size={14} /> Sync
            </button>
            <button onClick={toggleTheme} style={s.actionBtn}>
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div style={s.statsRow}>
          <div style={s.statCard("#00d4ff")}><div style={s.statNum("#00d4ff")}>{logs.length}</div><div style={{...s.filterLabel, textAlign:'center'}}>Requests</div></div>
          <div style={s.statCard("#ff2255")}><div style={s.statNum("#ff2255")}>{logs.filter(l=>l.threatDetected).length}</div><div style={{...s.filterLabel, textAlign:'center'}}>Threats</div></div>
          <div style={s.statCard("#ff8800")}><div style={s.statNum("#ff8800")}>{logs.filter(l=>l.statusCode >= 400).length}</div><div style={{...s.filterLabel, textAlign:'center'}}>Anomalies</div></div>
          <div style={s.statCard("#22cc77")}><div style={s.statNum("#22cc77")}>{logs.length > 0 ? Math.round(logs.reduce((a,b)=>a+(b.responseTimeMs||0),0)/logs.length) : 0}ms</div><div style={{...s.filterLabel, textAlign:'center'}}>Avg Latency</div></div>
        </div>

        {/* Filters */}
        <div style={s.filtersRow}>
          <div style={{ position: "relative" }} ref={dropdownRef}>
            <div style={s.filterLabel}>ACTOR</div>
            <div style={{ ...s.input, minWidth: "160px", cursor: "pointer", display: 'flex', justifyContent: 'space-between' }} onClick={() => setDropdownOpen(!dropdownOpen)}>
              {triggerLabel} <span>▾</span>
            </div>
            {dropdownOpen && (
              <div style={s.panel}>
                <div style={s.roleRow(showUserList)} onClick={() => { setShowUserList(!showUserList); setShowAdminList(false); }}>
                  <span>👤 Users ({userList.length})</span>
                </div>
                {showUserList && (
                  <div style={{maxHeight:'150px', overflowY:'auto', background: themeColors.rowBg}}>
                    {userList.map(u => <div key={u} style={{...s.td, border:'none', cursor:'pointer'}} onClick={() => {setUserFilter(u); setDropdownOpen(false);}}>@{u}</div>)}
                  </div>
                )}
                <div style={s.roleRow(showAdminList)} onClick={() => { setShowAdminList(!showAdminList); setShowUserList(false); }}>
                  <span>🛡️ Admins ({adminList.length})</span>
                </div>
                {showAdminList && (
                   <div style={{maxHeight:'150px', overflowY:'auto', background: themeColors.rowBg}}>
                     {adminList.map(u => <div key={u} style={{...s.td, border:'none', cursor:'pointer', color: themeColors.accent}} onClick={() => {setUserFilter(u); setDropdownOpen(false);}}>@{u}</div>)}
                   </div>
                )}
                <div style={{...s.td, textAlign:'center', cursor:'pointer', fontSize:'10px'}} onClick={() => {setUserFilter("ALL"); setDropdownOpen(false);}}>Reset Filter</div>
              </div>
            )}
          </div>

          <div>
            <div style={s.filterLabel}>METHOD</div>
            <select style={{...s.input, appearance:'none'}} value={methodFilter} onChange={(e)=>setMethodFilter(e.target.value)}>
              <option value="ALL">All Methods</option>
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
          </div>

          <div style={{ flex: 1 }}>
            <div style={s.filterLabel}>ENDPOINT SEARCH</div>
            <div style={{ position: 'relative' }}>
              <input style={{ ...s.input, width: '100%', paddingLeft: '35px' }} placeholder="Search URI or IP..." value={endpointSearch} onChange={(e) => setEndpointSearch(e.target.value)} />
              <Search size={14} style={{ position: 'absolute', left: '12px', top: '12px', color: themeColors.textMuted }} />
            </div>
          </div>
        </div>

        {/* Table */}
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>TIMESTAMP</th>
                <th style={s.th}>ACTOR</th>
                <th style={s.th}>METHOD</th>
                <th style={s.th}>ENDPOINT</th>
                <th style={s.th}>STATUS</th>
                <th style={s.th}>LATENCY</th>
                <th style={s.th}>THREAT</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, i) => (
                <tr key={i} style={s.tr(log.threatDetected)}>
                  <td style={{...s.td, color: themeColors.textMuted}}>{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td style={s.td}>
                    <span style={{ color: log.userRole === 'ADMIN' ? themeColors.accent : themeColors.textPrimary }}>
                      @{log.username || 'anon'}
                    </span>
                  </td>
                  <td style={s.td}><span style={s.methodBadge(log.method)}>{log.method}</span></td>
                  <td style={{...s.td, fontSize: '11px'}}>{log.endpoint}</td>
                  <td style={s.td}>
                    <span style={{ color: log.statusCode >= 400 ? '#ff2255' : '#22cc77', fontWeight: 700 }}>
                      {log.statusCode}
                    </span>
                  </td>
                  <td style={s.td}>{log.responseTimeMs}ms</td>
                  <td style={s.td}>
                    {log.threatDetected ? 
                      <span style={{color:'#ff2255', fontWeight:700, fontSize:'10px'}}>⚠️ {log.threatType}</span> : 
                      <span style={{color:'#22cc77', fontSize:'10px'}}>✓ Secure</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div style={{padding:'40px', textAlign:'center', color: themeColors.textMuted}}>No matching logs found.</div>}
        </div>
      </div>
    </div>
  );
}