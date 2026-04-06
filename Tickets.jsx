import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getTickets } from "../store";
import { SeverityBadge, StatusBadge, CategoryBadge } from "../components/Badges";
import { PlusIcon, ClockIcon } from "../components/Icons";

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterSeverity, setFilterSeverity] = useState("All");
  const [filterDept, setFilterDept] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [searchParams] = useSearchParams();

  useEffect(() => {
    setTickets(getTickets());
    const sf = searchParams.get("filter");
    if (sf) setFilterSeverity(sf);
  }, []);

  const statuses = ["All", "New", "Assigned", "In Progress", "Pending Info", "Resolved", "Closed"];
  const severities = ["All", "Critical", "High", "Medium", "Low"];
  const departments = ["All", ...new Set(getTickets().map(t => t.aiAnalysis?.department).filter(Boolean))];

  const filtered = tickets
    .filter(t => {
      if (filterStatus !== "All" && t.status !== filterStatus) return false;
      if (filterSeverity !== "All" && t.aiAnalysis?.severity !== filterSeverity) return false;
      if (filterDept !== "All" && t.aiAnalysis?.department !== filterDept) return false;
      if (search && !t.subject.toLowerCase().includes(search.toLowerCase()) && !t.submittedBy.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === "severity") {
        const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
        return (order[a.aiAnalysis?.severity] ?? 4) - (order[b.aiAnalysis?.severity] ?? 4);
      }
      return 0;
    });

  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tickets</h1>
          <p className="page-sub">{filtered.length} of {tickets.length} tickets</p>
        </div>
        <Link to="/tickets/new" className="btn-primary">
          <PlusIcon /> New Ticket
        </Link>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <input
          className="search-input"
          placeholder="Search tickets..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          {statuses.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="filter-select" value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)}>
          {severities.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="filter-select" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          {departments.map(d => <option key={d}>{d}</option>)}
        </select>
        <select className="filter-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="severity">Severity</option>
        </select>
      </div>

      {/* Table */}
      <div className="card no-pad">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Category</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Department</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} onClick={() => window.location = `/tickets/${t.id}`} className="table-row-link">
                  <td>
                    <div className="td-subject">{t.subject}</div>
                    <div className="td-sub">{t.submittedBy}</div>
                  </td>
                  <td>{t.aiAnalysis ? <CategoryBadge category={t.aiAnalysis.category} /> : <span className="pending-tag">Analyzing…</span>}</td>
                  <td>{t.aiAnalysis ? <SeverityBadge severity={t.aiAnalysis.severity} /> : "—"}</td>
                  <td><StatusBadge status={t.status} /></td>
                  <td>{t.aiAnalysis?.department || (t.aiAnalysis?.resolutionPath === "Auto-resolve" ? "Auto" : "—")}</td>
                  <td><span className="time-cell"><ClockIcon />{timeAgo(t.createdAt)}</span></td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="empty-row">No tickets match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
