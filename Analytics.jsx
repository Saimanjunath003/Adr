import { useState, useEffect } from "react";
import { getAnalytics, getTickets, getEmployees } from "../store";

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    setStats(getAnalytics());
    setTickets(getTickets());
    setEmployees(getEmployees());
  }, []);

  if (!stats) return null;

  const deptEntries = Object.entries(stats.deptLoad).sort((a, b) => b[1] - a[1]);
  const maxDeptLoad = Math.max(...deptEntries.map(([, v]) => v), 1);
  const maxCat = Math.max(...stats.topCategories.map(([, v]) => v), 1);

  const severityBreakdown = ["Critical", "High", "Medium", "Low"].map(s => ({
    label: s,
    count: tickets.filter(t => t.aiAnalysis?.severity === s).length,
  }));
  const maxSev = Math.max(...severityBreakdown.map(s => s.count), 1);

  const topAgents = employees
    .filter(e => e.active)
    .sort((a, b) => a.avgResolutionTime - b.avgResolutionTime)
    .slice(0, 5);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
        <p className="page-sub">System-wide performance overview</p>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid">
        {[
          { label: "Total Tickets", value: stats.total, sub: "All time", color: "#6366f1" },
          { label: "Open", value: stats.open, sub: "Needs attention", color: "#f59e0b" },
          { label: "Resolved", value: stats.resolved, sub: "Completed", color: "#10b981" },
          { label: "Auto-Resolved", value: stats.autoResolved, sub: "By AI", color: "#8b5cf6" },
          { label: "Critical", value: stats.escalated, sub: "High priority", color: "#ef4444" },
          { label: "AI Success Rate", value: `${stats.autoSuccessRate}%`, sub: "User satisfaction", color: "#06b6d4" },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ borderTopColor: k.color }}>
            <div className="kpi-value" style={{ color: k.color }}>{k.value}</div>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-sub">{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="analytics-grid">
        {/* Department Load */}
        <div className="card">
          <h3 className="card-title">Ticket Load by Department</h3>
          <div className="bar-chart">
            {deptEntries.map(([dept, count]) => (
              <div key={dept} className="bar-row">
                <span className="bar-label">{dept}</span>
                <div className="bar-track">
                  <div className="bar-fill dept" style={{ width: `${(count / maxDeptLoad) * 100}%` }} />
                </div>
                <span className="bar-val">{count}</span>
              </div>
            ))}
            {deptEntries.length === 0 && <p className="empty-msg">No data yet.</p>}
          </div>
        </div>

        {/* Top Categories */}
        <div className="card">
          <h3 className="card-title">Top Ticket Categories</h3>
          <div className="bar-chart">
            {stats.topCategories.map(([cat, count]) => (
              <div key={cat} className="bar-row">
                <span className="bar-label">{cat}</span>
                <div className="bar-track">
                  <div className="bar-fill cat" style={{ width: `${(count / maxCat) * 100}%` }} />
                </div>
                <span className="bar-val">{count}</span>
              </div>
            ))}
            {stats.topCategories.length === 0 && <p className="empty-msg">No data yet.</p>}
          </div>
        </div>

        {/* Severity Breakdown */}
        <div className="card">
          <h3 className="card-title">Severity Breakdown</h3>
          <div className="bar-chart">
            {severityBreakdown.map(({ label, count }) => {
              const colors = { Critical: "#ef4444", High: "#f97316", Medium: "#f59e0b", Low: "#10b981" };
              return (
                <div key={label} className="bar-row">
                  <span className="bar-label">{label}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(count / maxSev) * 100}%`, background: colors[label] }} />
                  </div>
                  <span className="bar-val">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Agents */}
        <div className="card">
          <h3 className="card-title">Fastest Agents (Avg Resolution Time)</h3>
          <div className="agent-rank-list">
            {topAgents.map((e, i) => (
              <div key={e.id} className="agent-rank-row">
                <span className="rank-num">#{i + 1}</span>
                <div className="agent-avatar sm">{e.name.split(" ").map(n => n[0]).join("")}</div>
                <div className="agent-rank-info">
                  <span className="agent-name">{e.name}</span>
                  <span className="agent-dept">{e.department}</span>
                </div>
                <span className="rank-time">{e.avgResolutionTime}h avg</span>
              </div>
            ))}
          </div>
        </div>

        {/* Auto-resolution donut */}
        <div className="card centered-card">
          <h3 className="card-title">Resolution Split</h3>
          <div className="donut-wrap">
            <svg viewBox="0 0 100 100" className="donut-svg">
              <circle cx="50" cy="50" r="38" fill="none" stroke="var(--border)" strokeWidth="14" />
              {stats.total > 0 && (
                <circle
                  cx="50" cy="50" r="38" fill="none" stroke="#8b5cf6" strokeWidth="14"
                  strokeDasharray={`${(stats.autoResolved / stats.total) * 238.76} 238.76`}
                  strokeDashoffset="59.69" strokeLinecap="round"
                />
              )}
            </svg>
            <div className="donut-center">
              <span className="donut-pct">{stats.total ? Math.round((stats.autoResolved / stats.total) * 100) : 0}%</span>
              <span className="donut-sub">Auto-resolved</span>
            </div>
          </div>
          <div className="donut-legend">
            <div className="legend-item"><span className="legend-dot" style={{ background: "#8b5cf6" }} />Auto ({stats.autoResolved})</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: "var(--border)" }} />Human ({stats.total - stats.autoResolved})</div>
          </div>
        </div>
      </div>
    </div>
  );
}
