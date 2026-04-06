import { useState, useEffect } from "react";
import { Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Tickets from "./pages/Tickets";
import NewTicket from "./pages/NewTicket";
import TicketDetail from "./pages/TicketDetail";
import Employees from "./pages/Employees";
import Analytics from "./pages/Analytics";
import { TicketIcon, UsersIcon, BarChartIcon, PlusIcon, HomeIcon, MenuIcon, XIcon } from "./components/Icons";

export default function App() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const nav = [
    { to: "/", label: "Dashboard", icon: HomeIcon },
    { to: "/tickets", label: "Tickets", icon: TicketIcon },
    { to: "/employees", label: "Employees", icon: UsersIcon },
    { to: "/analytics", label: "Analytics", icon: BarChartIcon },
  ];

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">TicketAI</span>
          </div>
          <button className="close-sidebar" onClick={() => setSidebarOpen(false)}>
            <XIcon />
          </button>
        </div>
        <nav className="sidebar-nav">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`nav-link ${location.pathname === to ? "active" : ""}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <Link to="/tickets/new" className="new-ticket-btn" onClick={() => setSidebarOpen(false)}>
            <PlusIcon />
            New Ticket
          </Link>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <main className="main-content">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
            <MenuIcon />
          </button>
          <div className="topbar-right">
            <div className="avatar">AD</div>
          </div>
        </header>
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/tickets/new" element={<NewTicket />} />
            <Route path="/tickets/:id" element={<TicketDetail />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
