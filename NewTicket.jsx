import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createTicket, applyAIAnalysis, getEmployees } from "../store";
import { analyzeTicket } from "../ai";
import { SpinnerIcon, BotIcon, CheckIcon } from "../components/Icons";
import { SeverityBadge, CategoryBadge } from "../components/Badges";

export default function NewTicket() {
  const nav = useNavigate();
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [step, setStep] = useState("form"); // form | analyzing | preview | done
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [ticketId, setTicketId] = useState(null);

  async function handleAnalyze(e) {
    e.preventDefault();
    if (!subject.trim() || !description.trim() || !email.trim()) {
      setError("Please fill all fields.");
      return;
    }
    setError("");
    setStep("analyzing");
    try {
      const result = await analyzeTicket(subject, description, getEmployees());
      setAnalysis(result);
      setStep("preview");
    } catch (err) {
      setError("AI analysis failed: " + err.message);
      setStep("form");
    }
  }

  function handleSubmit() {
    const ticket = createTicket(subject, description, email);
    applyAIAnalysis(ticket.id, analysis);
    setTicketId(ticket.id);
    setStep("done");
  }

  const employees = getEmployees();
  const assignee = analysis?.assigneeId ? employees.find(e => e.id === analysis.assigneeId) : null;

  if (step === "analyzing") {
    return (
      <div className="page centered">
        <div className="analyzing-card">
          <div className="analyzing-icon spin-wrap"><SpinnerIcon /></div>
          <h2>AI is analyzing your ticket…</h2>
          <p>Classifying issue, checking severity, finding the best assignee</p>
          <div className="analyzing-steps">
            <div className="anim-step">Classifying ticket category</div>
            <div className="anim-step delay-1">Assessing severity & sentiment</div>
            <div className="anim-step delay-2">Matching best available agent</div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "done") {
    return (
      <div className="page centered">
        <div className="done-card">
          <div className="done-icon"><CheckIcon /></div>
          <h2>{analysis?.resolutionPath === "Auto-resolve" ? "Ticket Auto-Resolved!" : "Ticket Submitted & Assigned!"}</h2>
          <p>{analysis?.resolutionPath === "Auto-resolve"
            ? "The AI has automatically resolved your ticket with a response."
            : `Your ticket has been routed to ${analysis?.department} and assigned to ${assignee?.name || "an agent"}.`}
          </p>
          <div className="done-actions">
            <button className="btn-primary" onClick={() => nav(`/tickets/${ticketId}`)}>View Ticket</button>
            <button className="btn-secondary" onClick={() => { setStep("form"); setSubject(""); setDescription(""); setEmail(""); setAnalysis(null); }}>Submit Another</button>
          </div>
        </div>
      </div>
    );
  }

  if (step === "preview" && analysis) {
    return (
      <div className="page">
        <div className="page-header">
          <h1 className="page-title">AI Analysis Preview</h1>
          <p className="page-sub">Review the AI's assessment before submitting</p>
        </div>
        <div className="preview-grid">
          <div className="card analysis-card">
            <div className="analysis-header">
              <BotIcon />
              <span>AI Analysis Result</span>
              <span className="confidence-tag">{analysis.confidence}% confidence</span>
            </div>

            <div className="analysis-grid">
              <div className="analysis-item">
                <span className="ai-label">Category</span>
                <CategoryBadge category={analysis.category} />
              </div>
              <div className="analysis-item">
                <span className="ai-label">Severity</span>
                <SeverityBadge severity={analysis.severity} />
              </div>
              <div className="analysis-item">
                <span className="ai-label">Resolution</span>
                <span className={`res-tag ${analysis.resolutionPath === "Auto-resolve" ? "auto" : "assign"}`}>
                  {analysis.resolutionPath}
                </span>
              </div>
              <div className="analysis-item">
                <span className="ai-label">Sentiment</span>
                <span className="sentiment-tag">{analysis.sentiment}</span>
              </div>
              {analysis.department && (
                <div className="analysis-item">
                  <span className="ai-label">Department</span>
                  <span className="dept-tag">{analysis.department}</span>
                </div>
              )}
              <div className="analysis-item">
                <span className="ai-label">Est. Resolution</span>
                <span className="time-tag">{analysis.estimatedTime}</span>
              </div>
            </div>

            <div className="analysis-summary">
              <span className="ai-label">AI Summary</span>
              <p>{analysis.summary}</p>
            </div>

            {analysis.autoResponse && (
              <div className="auto-response-box">
                <span className="ai-label">Auto-Response</span>
                <p>{analysis.autoResponse}</p>
              </div>
            )}

            {assignee && (
              <div className="assignee-box">
                <span className="ai-label">Suggested Assignee</span>
                <div className="assignee-row">
                  <div className="agent-avatar sm">{assignee.name.split(" ").map(n => n[0]).join("")}</div>
                  <div>
                    <div className="agent-name">{assignee.name}</div>
                    <div className="agent-dept">{assignee.role} · {assignee.department} · {assignee.currentLoad} open tickets</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: "1rem" }}>Ticket Summary</h3>
            <div className="ticket-preview-info">
              <div className="tp-row"><span>Subject</span><span>{subject}</span></div>
              <div className="tp-row"><span>From</span><span>{email}</span></div>
              <div className="tp-row description-row"><span>Description</span><span>{description}</span></div>
            </div>
            <div className="preview-actions">
              <button className="btn-primary full" onClick={handleSubmit}>Confirm & Submit</button>
              <button className="btn-ghost full" onClick={() => setStep("form")}>← Edit Ticket</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Submit a Ticket</h1>
        <p className="page-sub">Describe your issue — AI will analyze and route it instantly</p>
      </div>
      <div className="form-wrap">
        <div className="card form-card">
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={handleAnalyze}>
            <div className="field">
              <label>Your Email</label>
              <input className="input" type="email" placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label>Subject</label>
              <input className="input" placeholder="Brief description of the issue" value={subject} onChange={e => setSubject(e.target.value)} required />
            </div>
            <div className="field">
              <label>Description</label>
              <textarea className="input textarea" placeholder="Describe your issue in detail. Include steps to reproduce if it's a bug, or specific details about your request..." value={description} onChange={e => setDescription(e.target.value)} rows={6} required />
            </div>
            <div className="ai-note">
              <BotIcon />
              <span>AI will automatically classify, prioritize, and route your ticket</span>
            </div>
            <button type="submit" className="btn-primary full">Analyze & Preview →</button>
          </form>
        </div>

        {/* Sample prompts */}
        <div className="sample-prompts">
          <p className="samples-label">Try these examples:</p>
          {[
            { s: "Cannot access my work email", d: "I have been unable to log in to my Outlook account since yesterday morning. I get an 'Account Locked' error message every time I try." },
            { s: "How do I reset my password?", d: "I forgot my password for the internal HR portal. Please guide me on how to reset it." },
            { s: "Production database is very slow", d: "Our PostgreSQL production database has been running extremely slow for the past 3 hours. Multiple queries are timing out and affecting customer experience." },
          ].map((ex, i) => (
            <button key={i} className="sample-btn" onClick={() => { setSubject(ex.s); setDescription(ex.d); }}>
              {ex.s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
