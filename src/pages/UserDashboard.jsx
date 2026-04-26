import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { submitComplaint } from "../services/complaintsService.js";
import { predictComplaintDepartment } from "../services/predictionService.js";

const priorityLevels = ["Low", "Medium", "High"];
const fallbackDepartment = "General Administration";
const complaintMinLength = 10;
const complaintMaxLength = 600;

const priorityColor = { Low: "#1D7D4A", Medium: "#8C5F00", High: "#B72B2B" };

function UserDashboard({ session, onLogout }) {
  const navigate = useNavigate();
  const [complaintText, setComplaintText] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [predictedDepartment, setPredictedDepartment] =
    useState(fallbackDepartment);
  const [predictedForText, setPredictedForText] = useState("");

  useEffect(() => {
    let isActive = true;
    const cleanText = complaintText.trim();
    if (!cleanText)
      return () => {
        isActive = false;
      };
    const timer = setTimeout(async () => {
      try {
        const dept = await predictComplaintDepartment(cleanText);
        if (isActive) {
          setPredictedDepartment(dept);
          setPredictedForText(cleanText);
        }
      } catch {
        if (isActive) {
          setPredictedDepartment(fallbackDepartment);
          setPredictedForText(cleanText);
        }
      }
    }, 350);
    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [complaintText]);

  const cleanText = complaintText.trim();
  const isPredicting = cleanText.length > 0 && predictedForText !== cleanText;
  const deptDisplay = cleanText
    ? isPredicting
      ? "Predicting…"
      : predictedDepartment
    : fallbackDepartment;
  const complaintLength = cleanText.length;
  const isComplaintShort =
    complaintLength > 0 && complaintLength < complaintMinLength;
  const canSubmit = complaintLength >= complaintMinLength && !isSubmitting;

  const handleLogout = () => {
    onLogout();
    navigate("/");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (cleanText.length < complaintMinLength) {
      setFeedback({
        type: "error",
        text: `Complaint must be at least ${complaintMinLength} characters.`,
      });
      return;
    }
    setFeedback(null);
    setIsSubmitting(true);
    try {
      const resolved = isPredicting
        ? await predictComplaintDepartment(cleanText)
        : predictedDepartment;
      const created = await submitComplaint({
        regNo: session.regNo,
        studentName: session.name,
        text: cleanText,
        predictedDepartment: resolved,
        priority,
      });
      setComplaintText("");
      setPredictedDepartment(fallbackDepartment);
      setPredictedForText("");
      setPriority("Medium");
      setFeedback({
        type: "success",
        text: `${created.complaintId} submitted → ${created.assignedDepartment}`,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        text: error.message ?? "Unable to submit complaint.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="dashboard-layout">
      {/* ── Topbar ── */}
      <header className="panel topbar">
        <div>
          <p className="eyebrow">Student Portal</p>
          <h2>{session.name}</h2>
        </div>
        <div className="topbar-actions">
          <span className="id-pill">Reg: {session.regNo}</span>
          <button type="button" className="btn ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <section className="complaint-form-section">
        <article className="panel form-panel">
          <h3>Raise New Complaint</h3>

          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Complaint Description
              <textarea
                id="complaint-description"
                value={complaintText}
                onChange={(e) => setComplaintText(e.target.value)}
                placeholder="Describe your issue clearly. E.g. My scholarship amount has not been credited…"
                rows={5}
                minLength={complaintMinLength}
                maxLength={complaintMaxLength}
                required
              />
            </label>

            <div className="field-caption-row">
              <p className={isComplaintShort ? "field-error" : "field-hint"}>
                Minimum {complaintMinLength} characters for better prediction.
              </p>
              <span className="field-counter">
                {complaintLength}/{complaintMaxLength}
              </span>
            </div>

            <div className="field-row">
              <label>
                Priority
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {priorityLevels.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Predicted Department
                <input
                  type="text"
                  value={deptDisplay}
                  readOnly
                  style={{ fontStyle: isPredicting ? "italic" : "normal" }}
                />
              </label>
            </div>

            {/* Priority indicator */}
            {priority && (
              <div
                style={{ display: "flex", alignItems: "center", gap: "6px" }}
              >
                <span
                  style={{
                    display: "inline-block",
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: priorityColor[priority] ?? "#888",
                    flexShrink: 0,
                  }}
                />
                <span className="field-hint">{priority} priority selected</span>
              </div>
            )}

            <button type="submit" className="btn primary" disabled={!canSubmit}>
              {isSubmitting ? "Submitting…" : "Submit Complaint →"}
            </button>
          </form>

          {feedback && (
            <p
              className={`alert ${feedback.type}`}
              style={{ marginTop: "1rem" }}
            >
              {feedback.text}
            </p>
          )}
        </article>
      </section>
    </main>
  );
}

export default UserDashboard;
