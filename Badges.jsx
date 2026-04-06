export function SeverityBadge({ severity }) {
  const map = { Critical: "badge-critical", High: "badge-high", Medium: "badge-medium", Low: "badge-low" };
  return <span className={`badge ${map[severity] || "badge-low"}`}>{severity}</span>;
}

export function StatusBadge({ status }) {
  const map = {
    New: "badge-new", Assigned: "badge-assigned", "In Progress": "badge-inprogress",
    "Pending Info": "badge-pending", Resolved: "badge-resolved", Closed: "badge-closed",
  };
  return <span className={`badge ${map[status] || "badge-new"}`}>{status}</span>;
}

export function CategoryBadge({ category }) {
  return <span className="badge badge-category">{category}</span>;
}

export function AvailBadge({ availability }) {
  const map = { Available: "badge-resolved", Busy: "badge-high", "On Leave": "badge-pending" };
  return <span className={`badge ${map[availability] || "badge-low"}`}>{availability}</span>;
}
