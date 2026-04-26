import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  complaintStatuses,
  departments,
  formatDate,
  getComplaintStats,
} from "../utils/storage.js";
import {
  listComplaints,
  patchComplaint,
} from "../services/complaintsService.js";

const toClassName = (v) => v.toLowerCase().replace(/\s+/g, "-");

const priorityStyles = {
  Low: { color: "#065F46", background: "#D1FAE5" },
  Medium: { color: "#92640A", background: "#FEF3C7" },
  High: { color: "#A83358", background: "#FEE9EF" },
};

function AdminDashboard({ session, onLogout }) {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [feedback, setFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setIsLoading(true);
      setFeedback(null);
      try {
        const r = await listComplaints();
        if (alive) setComplaints(r);
      } catch (err) {
        if (alive)
          setFeedback({
            type: "error",
            text: err.message ?? "Unable to load complaints.",
          });
      } finally {
        if (alive) setIsLoading(false);
      }
    };
    void load();
    return () => {
      alive = false;
    };
  }, []);

  const stats = useMemo(() => getComplaintStats(complaints), [complaints]);

  const filtered = useMemo(
    () =>
      complaints.filter((c) => {
        const q = searchTerm.toLowerCase();
        const matchSearch =
          c.complaintId.toLowerCase().includes(q) ||
          c.regNo.toLowerCase().includes(q) ||
          c.text.toLowerCase().includes(q);
        const matchDept =
          departmentFilter === "All" ||
          c.assignedDepartment === departmentFilter;
        const matchStatus = statusFilter === "All" || c.status === statusFilter;
        return matchSearch && matchDept && matchStatus;
      }),
    [complaints, departmentFilter, searchTerm, statusFilter],
  );

  const hasFilters =
    searchTerm.trim().length > 0 ||
    departmentFilter !== "All" ||
    statusFilter !== "All";

  const refresh = async () => {
    const r = await listComplaints();
    setComplaints(r);
  };

  const handleUpdate = async (id, updates) => {
    setFeedback(null);
    setUpdatingId(id);
    try {
      await patchComplaint(id, updates);
      await refresh();
      setFeedback({ type: "success", text: `${id} updated.` });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message ?? `Could not update ${id}.`,
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate("/");
  };
  const clearFilters = () => {
    setSearchTerm("");
    setDeptFilter("All");
    setStatusFilter("All");
  };

  return (
    <main className="dashboard-layout">
      {/* Topbar */}
      <header className="panel topbar">
        <div>
          <p className="eyebrow">Admin Panel</p>
          <h2>{session.name}</h2>
        </div>
        <div className="topbar-actions">
          <span className="id-pill">ID: {session.adminId}</span>
          <button type="button" className="btn ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Stats */}
      <section className="panel">
        <h3>Overview</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <p>Total</p>
            <h4>{stats.total}</h4>
          </div>
          <div className="stat-card">
            <p>Pending</p>
            <h4>{stats.pending}</h4>
          </div>
          <div className="stat-card">
            <p>In Review</p>
            <h4>{stats.inReview}</h4>
          </div>
          <div className="stat-card">
            <p>Resolved</p>
            <h4>{stats.resolved}</h4>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="panel filters-panel">
        <h3>All Complaints</h3>
        <div className="filters-grid">
          <label>
            Search
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ID, reg number, or text…"
            />
          </label>
          <label>
            Department
            <select
              value={departmentFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {complaintStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>

        {hasFilters && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginTop: "0.875rem",
            }}
          >
            <span className="muted" style={{ fontSize: "0.8rem" }}>
              {filtered.length} of {complaints.length} complaints
            </span>
            <button
              type="button"
              className="btn ghost"
              style={{ padding: "0.25rem 0.7rem", fontSize: "0.78rem" }}
              onClick={clearFilters}
            >
              Clear
            </button>
          </div>
        )}

        {feedback && (
          <p className={`alert ${feedback.type}`} style={{ marginTop: "1rem" }}>
            {feedback.text}
          </p>
        )}
      </section>

      {/* Table */}
      <section className="panel" style={{ padding: 0, overflow: "hidden" }}>
        {isLoading ? (
          <p className="muted" style={{ padding: "2rem" }}>
            Loading complaints…
          </p>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <h4>
              {complaints.length === 0 ? "No complaints yet" : "No results"}
            </h4>
            <p className="muted">
              {complaints.length === 0
                ? "Student submissions will appear here once raised."
                : "Try adjusting your filters."}
            </p>
            {hasFilters && (
              <button
                type="button"
                className="btn ghost"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student</th>
                  <th>Complaint</th>
                  <th>Assign To</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Raised</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const isUpdating = updatingId === c.complaintId;
                  const ps = priorityStyles[c.priority];
                  return (
                    <tr
                      key={c.complaintId}
                      style={{ opacity: isUpdating ? 0.55 : 1 }}
                    >
                      <td>
                        <span
                          style={{
                            fontFamily: "monospace",
                            fontSize: "0.75rem",
                            background: "var(--violet-bg)",
                            color: "var(--violet-dark)",
                            padding: "2px 7px",
                            borderRadius: "6px",
                            whiteSpace: "nowrap",
                            fontWeight: 700,
                          }}
                        >
                          {c.complaintId}
                        </span>
                      </td>
                      <td>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: "0.85rem",
                            color: "var(--ink)",
                          }}
                        >
                          {c.studentName}
                        </div>
                        <div
                          style={{ fontSize: "0.74rem", color: "var(--ink-3)" }}
                        >
                          {c.regNo}
                        </div>
                      </td>
                      <td className="table-text">{c.text}</td>
                      <td>
                        <select
                          value={c.assignedDepartment}
                          onChange={(e) =>
                            handleUpdate(c.complaintId, {
                              assignedDepartment: e.target.value,
                            })
                          }
                          disabled={isUpdating}
                          style={{ minWidth: "140px" }}
                        >
                          {departments.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "5px",
                          }}
                        >
                          <span
                            className={`badge status-${toClassName(c.status)}`}
                          >
                            {c.status}
                          </span>
                          <select
                            value={c.status}
                            onChange={(e) =>
                              handleUpdate(c.complaintId, {
                                status: e.target.value,
                              })
                            }
                            disabled={isUpdating}
                            style={{ minWidth: "110px", fontSize: "0.78rem" }}
                          >
                            {complaintStatuses.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td>
                        {ps ? (
                          <span
                            style={{
                              display: "inline-block",
                              padding: "0.2rem 0.55rem",
                              borderRadius: "999px",
                              fontSize: "0.7rem",
                              fontWeight: 700,
                              ...ps,
                            }}
                          >
                            {c.priority}
                          </span>
                        ) : (
                          c.priority
                        )}
                      </td>
                      <td
                        style={{
                          fontSize: "0.79rem",
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatDate(c.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;
