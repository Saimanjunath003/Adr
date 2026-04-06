// store.js — localStorage-backed data layer

const KEYS = {
  tickets: "tkai_tickets",
  employees: "tkai_employees",
  feedback: "tkai_feedback",
};

// ── Seed data ──────────────────────────────────────────────────────────────

const SEED_EMPLOYEES = [
  { id: "e1", name: "Arjun Sharma", email: "arjun@company.com", department: "Engineering", role: "Senior Backend Engineer", skills: ["Database", "Python", "API"], avgResolutionTime: 4, currentLoad: 2, availability: "Available", active: true },
  { id: "e2", name: "Priya Mehta", email: "priya@company.com", department: "Engineering", role: "DevOps Engineer", skills: ["Server", "Networking", "Docker", "AWS"], avgResolutionTime: 3, currentLoad: 1, availability: "Available", active: true },
  { id: "e3", name: "Rahul Verma", email: "rahul@company.com", department: "Engineering", role: "Frontend Engineer", skills: ["React", "Bug", "UI"], avgResolutionTime: 5, currentLoad: 3, availability: "Busy", active: true },
  { id: "e4", name: "Sneha Kapoor", email: "sneha@company.com", department: "HR", role: "HR Manager", skills: ["Leave", "Onboarding", "Policy", "Payroll"], avgResolutionTime: 6, currentLoad: 1, availability: "Available", active: true },
  { id: "e5", name: "Vikram Nair", email: "vikram@company.com", department: "Finance", role: "Finance Lead", skills: ["Billing", "Payroll", "Reimbursement", "Tax"], avgResolutionTime: 8, currentLoad: 2, availability: "Available", active: true },
  { id: "e6", name: "Anjali Rao", email: "anjali@company.com", department: "IT", role: "IT Support Lead", skills: ["Access", "Networking", "Permissions", "Account"], avgResolutionTime: 2, currentLoad: 4, availability: "Busy", active: true },
  { id: "e7", name: "Kiran Das", email: "kiran@company.com", department: "Product", role: "Product Manager", skills: ["Feature", "Bug", "UX", "Roadmap"], avgResolutionTime: 12, currentLoad: 0, availability: "Available", active: true },
  { id: "e8", name: "Meera Iyer", email: "meera@company.com", department: "Marketing", role: "Marketing Manager", skills: ["Content", "Branding", "Campaign"], avgResolutionTime: 10, currentLoad: 1, availability: "On Leave", active: true },
  { id: "e9", name: "Suresh Pillai", email: "suresh@company.com", department: "Legal", role: "Legal Counsel", skills: ["Compliance", "Legal", "Contract"], avgResolutionTime: 24, currentLoad: 1, availability: "Available", active: true },
  { id: "e10", name: "Deepa Krishnan", email: "deepa@company.com", department: "Engineering", role: "Database Admin", skills: ["Database", "SQL", "Migration", "Performance"], avgResolutionTime: 5, currentLoad: 0, availability: "Available", active: true },
];

const SEED_TICKETS = [
  {
    id: "t1", subject: "Cannot access company VPN", description: "I've been locked out of the VPN since this morning. Need urgent access to work from home.", submittedBy: "john.doe@company.com", createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(), status: "In Progress",
    aiAnalysis: { category: "Access", summary: "Employee is locked out of corporate VPN and requires urgent access restoration to continue remote work.", severity: "High", resolutionPath: "Assign", sentiment: "Frustrated", department: "IT", assigneeId: "e6", confidence: 94, estimatedTime: "2 hours" },
    timeline: [{ time: new Date(Date.now() - 3600000 * 5).toISOString(), action: "Ticket created", by: "john.doe@company.com" }, { time: new Date(Date.now() - 3600000 * 4).toISOString(), action: "AI Analysis complete — routed to IT", by: "AI" }, { time: new Date(Date.now() - 3600000 * 2).toISOString(), action: "Status changed to In Progress", by: "Anjali Rao" }],
    notes: [], feedback: null
  },
  {
    id: "t2", subject: "How do I apply for annual leave?", description: "I'm a new joiner and don't know the leave application process. Can someone help?", submittedBy: "riya.singh@company.com", createdAt: new Date(Date.now() - 3600000 * 10).toISOString(), updatedAt: new Date(Date.now() - 3600000 * 10).toISOString(), status: "Resolved",
    aiAnalysis: { category: "HR", summary: "New employee requesting information about the annual leave application process and HR policy.", severity: "Low", resolutionPath: "Auto-resolve", sentiment: "Polite", department: null, assigneeId: null, confidence: 97, estimatedTime: "Immediate", autoResponse: "Hi Riya! To apply for annual leave: 1) Log in to the HR Portal at hr.company.com, 2) Click 'Leave Management' → 'Apply Leave', 3) Select dates and leave type, 4) Your manager will be notified automatically. Our policy allows 18 days of annual leave per year. For further questions, contact HR at hr@company.com." },
    timeline: [{ time: new Date(Date.now() - 3600000 * 10).toISOString(), action: "Ticket created", by: "riya.singh@company.com" }, { time: new Date(Date.now() - 3600000 * 10).toISOString(), action: "AI auto-resolved with response", by: "AI" }],
    notes: [], feedback: "yes"
  },
  {
    id: "t3", subject: "Database is running extremely slow", description: "The production database has been responding very slowly for the past 2 hours. Several queries are timing out.", submittedBy: "dev.team@company.com", createdAt: new Date(Date.now() - 7200000).toISOString(), updatedAt: new Date(Date.now() - 3600000).toISOString(), status: "Assigned",
    aiAnalysis: { category: "DB", summary: "Production database experiencing severe performance degradation with query timeouts affecting business operations.", severity: "Critical", resolutionPath: "Assign", sentiment: "Frustrated", department: "Engineering", assigneeId: "e10", confidence: 96, estimatedTime: "1 hour" },
    timeline: [{ time: new Date(Date.now() - 7200000).toISOString(), action: "Ticket created", by: "dev.team@company.com" }, { time: new Date(Date.now() - 7200000).toISOString(), action: "AI Analysis — Critical DB issue, routed to Engineering (DB Admin)", by: "AI" }, { time: new Date(Date.now() - 3600000).toISOString(), action: "Assigned to Deepa Krishnan", by: "System" }],
    notes: [], feedback: null
  },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function init() {
  if (!localStorage.getItem(KEYS.employees)) save(KEYS.employees, SEED_EMPLOYEES);
  if (!localStorage.getItem(KEYS.tickets)) save(KEYS.tickets, SEED_TICKETS);
}

// ── Employees ──────────────────────────────────────────────────────────────

export function getEmployees() { return load(KEYS.employees, SEED_EMPLOYEES); }

export function saveEmployee(emp) {
  const list = getEmployees();
  const idx = list.findIndex(e => e.id === emp.id);
  if (idx >= 0) list[idx] = emp; else list.push(emp);
  save(KEYS.employees, list);
}

export function deleteEmployee(id) {
  const list = getEmployees().map(e => e.id === id ? { ...e, active: false } : e);
  save(KEYS.employees, list);
}

// ── Tickets ────────────────────────────────────────────────────────────────

export function getTickets() { return load(KEYS.tickets, SEED_TICKETS); }

export function getTicket(id) { return getTickets().find(t => t.id === id); }

export function saveTicket(ticket) {
  const list = getTickets();
  const idx = list.findIndex(t => t.id === ticket.id);
  if (idx >= 0) list[idx] = ticket; else list.push(ticket);
  save(KEYS.tickets, list);
  return ticket;
}

export function createTicket(subject, description, email) {
  const id = "t" + Date.now();
  const ticket = {
    id, subject, description, submittedBy: email,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    status: "New", aiAnalysis: null,
    timeline: [{ time: new Date().toISOString(), action: "Ticket created", by: email }],
    notes: [], feedback: null,
  };
  saveTicket(ticket);
  return ticket;
}

export function updateTicketStatus(id, status, by = "Agent") {
  const ticket = getTicket(id);
  if (!ticket) return;
  ticket.status = status;
  ticket.updatedAt = new Date().toISOString();
  ticket.timeline.push({ time: new Date().toISOString(), action: `Status changed to ${status}`, by });
  saveTicket(ticket);

  // Update employee load
  if (ticket.aiAnalysis?.assigneeId) {
    const emps = getEmployees();
    const emp = emps.find(e => e.id === ticket.aiAnalysis.assigneeId);
    if (emp) {
      if (status === "Resolved" || status === "Closed") emp.currentLoad = Math.max(0, emp.currentLoad - 1);
      saveEmployee(emp);
    }
  }
  return ticket;
}

export function addNote(id, note, by = "Agent") {
  const ticket = getTicket(id);
  if (!ticket) return;
  ticket.notes.push({ time: new Date().toISOString(), text: note, by });
  ticket.timeline.push({ time: new Date().toISOString(), action: `Note added: "${note.slice(0, 40)}..."`, by });
  ticket.updatedAt = new Date().toISOString();
  saveTicket(ticket);
}

export function setFeedback(id, value) {
  const ticket = getTicket(id);
  if (!ticket) return;
  ticket.feedback = value;
  saveTicket(ticket);
}

export function applyAIAnalysis(id, analysis) {
  const ticket = getTicket(id);
  if (!ticket) return;
  ticket.aiAnalysis = analysis;
  ticket.updatedAt = new Date().toISOString();

  if (analysis.resolutionPath === "Auto-resolve") {
    ticket.status = "Resolved";
    ticket.timeline.push({ time: new Date().toISOString(), action: "AI auto-resolved ticket", by: "AI" });
  } else {
    ticket.status = "Assigned";
    ticket.timeline.push({ time: new Date().toISOString(), action: `AI routed to ${analysis.department} → ${getEmployees().find(e => e.id === analysis.assigneeId)?.name || "TBD"}`, by: "AI" });
    // bump employee load
    if (analysis.assigneeId) {
      const emps = getEmployees();
      const emp = emps.find(e => e.id === analysis.assigneeId);
      if (emp) { emp.currentLoad += 1; saveEmployee(emp); }
    }
  }
  saveTicket(ticket);
  return ticket;
}

// ── Analytics ──────────────────────────────────────────────────────────────

export function getAnalytics() {
  const tickets = getTickets();
  const total = tickets.length;
  const open = tickets.filter(t => !["Resolved", "Closed"].includes(t.status)).length;
  const resolved = tickets.filter(t => t.status === "Resolved" || t.status === "Closed").length;
  const autoResolved = tickets.filter(t => t.aiAnalysis?.resolutionPath === "Auto-resolve").length;
  const escalated = tickets.filter(t => t.aiAnalysis?.severity === "Critical").length;
  const helpfulFeedback = tickets.filter(t => t.feedback === "yes").length;
  const feedbackTotal = tickets.filter(t => t.feedback !== null).length;

  const deptLoad = {};
  tickets.forEach(t => {
    const dept = t.aiAnalysis?.department || "Unassigned";
    deptLoad[dept] = (deptLoad[dept] || 0) + 1;
  });

  const catCount = {};
  tickets.forEach(t => {
    const cat = t.aiAnalysis?.category || "Other";
    catCount[cat] = (catCount[cat] || 0) + 1;
  });
  const topCategories = Object.entries(catCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return { total, open, resolved, autoResolved, escalated, deptLoad, topCategories, autoSuccessRate: feedbackTotal ? Math.round((helpfulFeedback / feedbackTotal) * 100) : 0 };
}

init();
