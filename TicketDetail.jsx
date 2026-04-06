import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getTicket, getEmployees, updateTicketStatus, addNote, setFeedback } from "../store";
import { SeverityBadge, StatusBadge, CategoryBadge, AvailBadge } from "../components/Badges";
import { BotIcon, ClockIcon, CheckIcon, AlertIcon } from "../components/Icons";

const STATUSES = ["New", "Assigned", "In Progress", "Pending Info", "Resolved", "Closed"];

export default function TicketDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [note, setNote] = useState("");
  const [newStatus, setNewStatus] = useState("");

  function reload() {
    const t = getTicket(id);
    if (!t) { nav("/tickets"); return; }
    setTicket(t);
    setNewStatus(t.status);
    setEmployees(getEmployees());
  }

  useEffect(() => { reload(); }, [id]);

  if (!ticket) return null;

  const analysis = ticket.aiAnalysis;
  const assignee = analysis?.assigneeId ? employees.find(e => e.id === analysis.assigneeId) : null;

  function handleStatusChange() {
    updateTicketStatus(id, newStatus, "Agent");
    reload();
  }

  function handleNote() {
    if (!note.trim()) return;
    addNote(id, note, "Agent");
    setNote("");
    reload();
  }

  function handleFeedback(val) {
    setFeedback(id, val);
    reload();
  }

  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <button className="back-btn" onClick={() => nav("/tickets")}>← Back to Tickets</button>
          <h1 className="page-title" style={{ marginTop: "0.5rem" }}>{ticket.subject}</h1>
          <div className="ticket-meta">
            <span>{ticket.submittedBy}</span>
            <span>·</span>
            <span>{timeAgo(ticket.createdAt)}</span>
            <span>·</span>
            <span>#{ticket.id}</span>
          </div>
        </div>
        <div className="status-control">
          <select className="filter-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <button className="btn-primary" onClick={handleStatusChange}>Update Status</button>
        </div>
      </div>

      <div className="detail-grid">
        {/* Left column */}
        <div className="detail-left">
          {/* Description */}
          <div className="card">
            <h3 className="card-title">Description</h3>
            <p className="desc-text">{ticket.description}</p>
          </div>

          {/* AI Analysis */}
          {analysis && (
            <div className="card ai-card">
              <div className="ai-card-header">
                <BotIcon />
                <h3 className="card-title">AI Analysis</h3>
                <span className="confidence-tag">{analysis.confidence}% confidence</span>
              </div>
              <div className="analysis-grid">
                <div className="analysis-item"><span className="ai-label">Category</span><CategoryBadge category={analysis.category} /></div>
                <div className="analysis-item"><span className="ai-label">Severity</span><SeverityBadge severity={analysis.severity} /></div>
                <div className="analysis-item"><span className="ai-label">Status</span><StatusBadge status={ticket.status} /></div>
                <div className="analysis-item"><span className="ai-label">Sentiment</span><span className="sentiment-tag">{analysis.sentiment}</span></div>
                {analysis.department && <div className="analysis-item"><span className="ai-label">Department</span><span className="dept-tag">{analysis.department}</span></div>}
                <div className="analysis-item"><span className="ai-label">Est. Time</span><span className="time-tag">{analysis.estimatedTime}</span></div>
              </div>
              <div className="analysis-summary">
                <span className="ai-label">Summary</span>
                <p>{analysis.summary}</p>
              </div>
              {analysis.autoResponse && (
                <div className="auto-response-box">
                  <span className="ai-label">Auto-Response Sent</span>
                  <p>{analysis.autoResponse}</p>
                  {ticket.feedback === null && (
                    <div className="feedback-row">
                      <span>Was this helpful?</span>
                      <button className="fb-btn yes" onClick={() => handleFeedback("yes")}><CheckIcon /> Yes</button>
                      <button className="fb-btn no" onClick={() => handleFeedback("no")}>No</button>
                    </div>
                  )}
                  {ticket.feedback !== null && (
                    <div className="feedback-given">Feedback: <strong>{ticket.feedback === "yes" ? "👍 Helpful" : "👎 Not helpful"}</strong></div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Notes */}
          <div className="card">
            <h3 className="card-title">Internal Notes</h3>
            {ticket.notes.length === 0 && <p className="empty-msg">No notes yet.</p>}
            {ticket.notes.map((n, i) => (
              <div key={i} className="note-item">
                <div className="note-header"><span className="note-by">{n.by}</span><span className="note-time">{formatDate(n.time)}</span></div>
                <p className="note-text">{n.text}</p>
              </div>
            ))}
            <div className="note-input-row">
              <textarea className="input textarea sm" placeholder="Add an internal note..." value={note} onChange={e => setNote(e.target.value)} rows={3} />
              <button className="btn-primary" onClick={handleNote}>Add Note</button>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="detail-right">
          {/* Assignee */}
          {assignee && (
            <div className="card">
              <h3 className="card-title">Assigned Agent</h3>
              <div className="assignee-card-body">
                <div className="agent-avatar lg">{assignee.name.split(" ").map(n => n[0]).join("")}</div>
                <div className="agent-info">
                  <div className="agent-name">{assignee.name}</div>
                  <div className="agent-dept">{assignee.role}</div>
                  <div className="agent-dept">{assignee.department}</div>
                  <AvailBadge availability={assignee.availability} />
                </div>
              </div>
              <div className="agent-stats">
                <div className="agent-stat"><span>{assignee.currentLoad}</span><span>Open</span></div>
                <div className="agent-stat"><span>{assignee.avgResolutionTime}h</span><span>Avg Time</span></div>
              </div>
              <div className="skill-tags">
                {assignee.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="card">
            <h3 className="card-title">Ticket Timeline</h3>
            <div className="timeline">
              {[...ticket.timeline].reverse().map((e, i) => (
                <div key={i} className="timeline-item">
                  <div className="tl-dot" />
                  <div className="tl-body">
                    <div className="tl-action">{e.action}</div>
                    <div className="tl-meta"><span>{e.by}</span> · <span>{formatDate(e.time)}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
