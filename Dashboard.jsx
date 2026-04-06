import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getTickets, getEmployees } from "../store";
import { SeverityBadge, StatusBadge } from "../components/Badges";
import { ChevronRightIcon, TicketIcon, UsersIcon, CheckIcon, AlertIcon } from "../components/Icons";

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    setTickets(getTickets());
    setEmployees(getEmployees());
  }, []);

  const open = tickets.filter(t => !["Resolved", "Closed"].includes(t.status));
  const resolved = tickets.filter(t => ["Resolved", "Closed"].includes(t.status));
  const autoResolved = tickets.filter(t => t.aiAnalysis?.resolutionPath === "Auto-resolve");
  const critical = tickets.filter(t => t.aiAnalysis?.severity === "Critical" && !["Resolved", "Closed"].includes(t.status));
  const recent = [...tickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  const stats = [
    { label: "Open Tickets", value: open.length, icon: TicketIcon, color: "stat-blue" },
    { label: "Resolved", value: resolved.length, icon: CheckIcon, color: "stat-green" },
    { label: "Auto-Resolved", value: autoResolved.length, icon: UsersIcon, color: "stat-purple" },
    { label: "Critical", value: critical.length, icon: AlertIcon, color: "stat-red" },
  ];

  const availableEmps = employees.filter(e => e.availability === "Available" && e.active);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-sub">Welcome back — here's your system overview</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className={`stat-card ${color}`}>
            <div className="stat-icon"><Icon /></div>
            <div className="stat-body">
              <div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Critical alerts */}
      {critical.length > 0 && (
        <div className="alert-banner">
          <AlertIcon />
          <span>{critical.length} critical ticket{critical.length > 1 ? "s" : ""} need immediate attention</span>
          <Link to="/tickets?filter=Critical" className="alert-link">View →</Link>
        </div>
      )}

      <div className="dash-grid">
        {/* Recent tickets */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Tickets</h2>
            <Link to="/tickets" className="card-link">View all <ChevronRightIcon /></Link>
          </div>
          <div className="ticket-list">
            {recent.map(t => (
              <Link key={t.id} to={`/tickets/${t.id}`} className="ticket-row">
                <div className="ticket-row-info">
                  <span className="ticket-row-subject">{t.subject}</span>
                  <span className="ticket-row-by">{t.submittedBy}</span>
                </div>
                <div className="ticket-row-badges">
                  {t.aiAnalysis && <SeverityBadge severity={t.aiAnalysis.severity} />}
                  <StatusBadge status={t.status} />
                </div>
              </Link>
            ))}
            {recent.length === 0 && <p className="empty-msg">No tickets yet. <Link to="/tickets/new">Create one →</Link></p>}
          </div>
        </div>

        {/* Available agents */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Available Agents</h2>
            <Link to="/employees" className="card-link">Manage <ChevronRightIcon /></Link>
          </div>
          <div className="agent-list">
            {availableEmps.slice(0, 6).map(e => (
              <div key={e.id} className="agent-row">
                <div className="agent-avatar">{e.name.split(" ").map(n => n[0]).join("")}</div>
                <div className="agent-info">
                  <span className="agent-name">{e.name}</span>
                  <span className="agent-dept">{e.department} · {e.role}</span>
                </div>
                <div className="agent-load">
                  <span className="load-num">{e.currentLoad}</span>
                  <span className="load-label">tickets</span>
                </div>
              </div>
            ))}
            {availableEmps.length === 0 && <p className="empty-msg">No agents available right now.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
