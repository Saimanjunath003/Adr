import { useState, useEffect } from "react";
import { getEmployees, saveEmployee, deleteEmployee } from "../store";
import { AvailBadge } from "../components/Badges";
import { PlusIcon, EditIcon, TrashIcon } from "../components/Icons";

const DEPTS = ["Engineering", "HR", "Finance", "IT", "Product", "Marketing", "Legal", "DevOps"];
const AVAILABILITIES = ["Available", "Busy", "On Leave"];
const ALL_SKILLS = ["Database", "Python", "API", "Server", "Networking", "Docker", "AWS", "React", "Bug", "UI", "Leave", "Onboarding", "Policy", "Payroll", "Billing", "Reimbursement", "Tax", "Access", "Permissions", "Account", "Feature", "UX", "Roadmap", "Content", "Branding", "Compliance", "Legal", "Contract", "SQL", "Migration"];

const EMPTY_EMP = { id: "", name: "", email: "", department: "Engineering", role: "", skills: [], avgResolutionTime: 4, currentLoad: 0, availability: "Available", active: true };

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_EMP);
  const [filterDept, setFilterDept] = useState("All");

  function reload() { setEmployees(getEmployees().filter(e => e.active)); }
  useEffect(() => { reload(); }, []);

  function openNew() { setForm({ ...EMPTY_EMP, id: "e" + Date.now() }); setEditing(null); setModal(true); }
  function openEdit(emp) { setForm({ ...emp }); setEditing(emp.id); setModal(true); }

  function handleSave() {
    if (!form.name || !form.email || !form.role) return;
    saveEmployee(form);
    reload();
    setModal(false);
  }

  function handleDelete(id) {
    if (!confirm("Deactivate this employee?")) return;
    deleteEmployee(id);
    reload();
  }

  function toggleSkill(skill) {
    setForm(f => ({
      ...f,
      skills: f.skills.includes(skill) ? f.skills.filter(s => s !== skill) : [...f.skills, skill],
    }));
  }

  const filtered = employees.filter(e => filterDept === "All" || e.department === filterDept);
  const depts = ["All", ...DEPTS];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Employee Directory</h1>
          <p className="page-sub">{employees.length} active employees</p>
        </div>
        <button className="btn-primary" onClick={openNew}><PlusIcon /> Add Employee</button>
      </div>

      <div className="filters-bar">
        {depts.map(d => (
          <button key={d} className={`tab-btn ${filterDept === d ? "active" : ""}`} onClick={() => setFilterDept(d)}>{d}</button>
        ))}
      </div>

      <div className="emp-grid">
        {filtered.map(e => (
          <div key={e.id} className="emp-card">
            <div className="emp-card-top">
              <div className="agent-avatar lg">{e.name.split(" ").map(n => n[0]).join("")}</div>
              <div className="emp-actions">
                <button className="icon-btn" onClick={() => openEdit(e)}><EditIcon /></button>
                <button className="icon-btn danger" onClick={() => handleDelete(e.id)}><TrashIcon /></button>
              </div>
            </div>
            <div className="emp-name">{e.name}</div>
            <div className="emp-role">{e.role}</div>
            <div className="emp-dept">{e.department}</div>
            <AvailBadge availability={e.availability} />
            <div className="emp-stats">
              <div className="emp-stat"><span>{e.currentLoad}</span><span>Open</span></div>
              <div className="emp-stat"><span>{e.avgResolutionTime}h</span><span>Avg</span></div>
            </div>
            <div className="skill-tags">
              {e.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
            </div>
            <div className="emp-email">{e.email}</div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>{editing ? "Edit Employee" : "Add Employee"}</h2>
              <button className="close-btn" onClick={() => setModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="modal-grid">
                <div className="field">
                  <label>Full Name</label>
                  <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Arjun Sharma" />
                </div>
                <div className="field">
                  <label>Email</label>
                  <input className="input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="arjun@company.com" />
                </div>
                <div className="field">
                  <label>Role / Designation</label>
                  <input className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} placeholder="Senior Backend Engineer" />
                </div>
                <div className="field">
                  <label>Department</label>
                  <select className="input" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
                    {DEPTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Availability</label>
                  <select className="input" value={form.availability} onChange={e => setForm(f => ({ ...f, availability: e.target.value }))}>
                    {AVAILABILITIES.map(a => <option key={a}>{a}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Avg Resolution Time (hrs)</label>
                  <input className="input" type="number" min="1" value={form.avgResolutionTime} onChange={e => setForm(f => ({ ...f, avgResolutionTime: +e.target.value }))} />
                </div>
              </div>
              <div className="field">
                <label>Skill Tags</label>
                <div className="skill-picker">
                  {ALL_SKILLS.map(s => (
                    <button key={s} type="button" className={`skill-pick-btn ${form.skills.includes(s) ? "selected" : ""}`} onClick={() => toggleSkill(s)}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleSave}>{editing ? "Save Changes" : "Add Employee"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
