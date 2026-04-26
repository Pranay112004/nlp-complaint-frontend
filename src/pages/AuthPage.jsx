import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { setSession } from "../utils/storage.js";
import {
  loginAdmin,
  loginStudent,
  registerStudent,
} from "../services/authService.js";

const tabOptions = [
  { id: "student-login", label: "Sign In" },
  { id: "create-account", label: "Register" },
  { id: "admin-login", label: "Admin" },
];

const defaultStudentLogin = { regNo: "", password: "" };
const defaultSignup = {
  name: "",
  regNo: "",
  password: "",
  confirmPassword: "",
};
const defaultAdminLogin = { adminId: "", password: "" };

function AuthPage({ session, onAuthChange }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("student-login");
  const [studentLogin, setStudentLogin] = useState(defaultStudentLogin);
  const [signupData, setSignupData] = useState(defaultSignup);
  const [adminLogin, setAdminLogin] = useState(defaultAdminLogin);
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const trimmedName = signupData.name.trim();
  const trimmedRegNo = signupData.regNo.trim();
  const trimmedPassword = signupData.password.trim();
  const isSignupValid =
    trimmedName.length >= 3 &&
    trimmedRegNo.length >= 5 &&
    trimmedPassword.length >= 6 &&
    signupData.password === signupData.confirmPassword;
  const showMismatch =
    signupData.confirmPassword.length > 0 &&
    signupData.password !== signupData.confirmPassword;

  useEffect(() => {
    if (session?.role === "user") navigate("/user", { replace: true });
    if (session?.role === "admin") navigate("/admin", { replace: true });
  }, [navigate, session]);

  const setMsg = (type, text) => setFeedback({ type, text });

  const handleStudentLogin = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);
    try {
      const s = await loginStudent(studentLogin);
      setSession(s);
      onAuthChange(s);
      navigate("/user");
    } catch (err) {
      setMsg("error", err.message ?? "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (trimmedName.length < 3) {
      setMsg("error", "Enter a valid full name.");
      return;
    }
    if (trimmedRegNo.length < 5) {
      setMsg("error", "Registration number must be at least 5 chars.");
      return;
    }
    if (trimmedPassword.length < 6) {
      setMsg("error", "Password must be at least 6 chars.");
      return;
    }
    if (signupData.password !== signupData.confirmPassword) {
      setMsg("error", "Passwords do not match.");
      return;
    }
    setIsSubmitting(true);
    try {
      const c = await registerStudent(signupData);
      if (!c.ok) {
        setMsg("error", c.message);
        return;
      }
      const s = {
        role: "user",
        name: c.user.name,
        regNo: c.user.regNo ?? c.user.registrationNumber,
      };
      setSession(s);
      onAuthChange(s);
      navigate("/user");
    } catch (err) {
      setMsg("error", err.message ?? "Unable to create account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);
    try {
      const s = await loginAdmin(adminLogin);
      setSession(s);
      onAuthChange(s);
      navigate("/admin");
    } catch (err) {
      setMsg("error", err.message ?? "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const changeTab = (id) => {
    setActiveTab(id);
    setFeedback(null);
  };

  return (
    <main className="auth-layout">
      {/* Hero */}
      <section className="panel hero-panel">
        <div>
          <p className="eyebrow">College Grievance Portal</p>
          <h1>One place for all your campus complaints</h1>
        </div>
        <p className="muted">
          Submit your grievance and it gets routed to the right department
          automatically. Track status in real time — no follow-ups needed.
        </p>

        <div className="hero-grid">
          <article className="hero-card">
            <h3>Submit Easily</h3>
            <p>Describe your issue in simple words. No forms to fill out.</p>
          </article>
          <article className="hero-card">
            <h3>Auto Routing</h3>
            <p>Complaints reach the right desk without manual intervention.</p>
          </article>
          <article className="hero-card">
            <h3>Live Tracking</h3>
            <p>See status updates as the admin reviews your complaint.</p>
          </article>
        </div>

        <div className="note-box">
          <p>
            Demo — Student:{" "}
            <strong style={{ color: "#C9C4FF" }}>2024CS101 / student123</strong>
            &nbsp;·&nbsp; Admin:{" "}
            <strong style={{ color: "#C9C4FF" }}>ADMIN001 / admin123</strong>
          </p>
        </div>
      </section>

      {/* Auth panel */}
      <section className="panel auth-panel">
        <div style={{ marginBottom: "1.75rem" }}>
          <p className="eyebrow">Get started</p>
          <h2 style={{ marginTop: "0.2rem" }}>
            {activeTab === "admin-login" ? "Admin Portal" : "Student Portal"}
          </h2>
        </div>

        <div className="tabs">
          {tabOptions.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tab-btn ${activeTab === t.id ? "active" : ""}`}
              onClick={() => changeTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {feedback && (
          <p
            className={`alert ${feedback.type}`}
            style={{ marginBottom: "1rem" }}
          >
            {feedback.text}
          </p>
        )}

        {activeTab === "student-login" && (
          <form className="form-grid" onSubmit={handleStudentLogin}>
            <label>
              Registration Number
              <input
                type="text"
                value={studentLogin.regNo}
                onChange={(e) =>
                  setStudentLogin((p) => ({ ...p, regNo: e.target.value }))
                }
                placeholder="e.g. 2024CS101"
                disabled={isSubmitting}
                minLength={5}
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={studentLogin.password}
                onChange={(e) =>
                  setStudentLogin((p) => ({ ...p, password: e.target.value }))
                }
                placeholder="Enter your password"
                disabled={isSubmitting}
                minLength={6}
                autoComplete="current-password"
                required
              />
            </label>
            <button
              type="submit"
              className="btn primary full-width"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing in…" : "Sign In →"}
            </button>
          </form>
        )}

        {activeTab === "create-account" && (
          <form className="form-grid" onSubmit={handleSignup}>
            <label>
              Full Name
              <input
                type="text"
                value={signupData.name}
                onChange={(e) =>
                  setSignupData((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Your full name"
                disabled={isSubmitting}
                minLength={3}
                autoComplete="name"
                required
              />
            </label>
            <label>
              Registration Number
              <input
                type="text"
                value={signupData.regNo}
                onChange={(e) =>
                  setSignupData((p) => ({ ...p, regNo: e.target.value }))
                }
                placeholder="e.g. 2024CS101"
                disabled={isSubmitting}
                minLength={5}
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={signupData.password}
                onChange={(e) =>
                  setSignupData((p) => ({ ...p, password: e.target.value }))
                }
                placeholder="Min 6 characters"
                disabled={isSubmitting}
                minLength={6}
                autoComplete="new-password"
                required
              />
            </label>
            <label>
              Confirm Password
              <input
                type="password"
                value={signupData.confirmPassword}
                onChange={(e) =>
                  setSignupData((p) => ({
                    ...p,
                    confirmPassword: e.target.value,
                  }))
                }
                placeholder="Re-enter password"
                disabled={isSubmitting}
                minLength={6}
                autoComplete="new-password"
                required
              />
            </label>
            {showMismatch && (
              <p className="field-error">Passwords do not match.</p>
            )}
            <button
              type="submit"
              className="btn primary full-width"
              disabled={isSubmitting || !isSignupValid}
            >
              {isSubmitting ? "Creating account…" : "Create Account →"}
            </button>
          </form>
        )}

        {activeTab === "admin-login" && (
          <form className="form-grid" onSubmit={handleAdminLogin}>
            <label>
              Admin ID
              <input
                type="text"
                value={adminLogin.adminId}
                onChange={(e) =>
                  setAdminLogin((p) => ({ ...p, adminId: e.target.value }))
                }
                placeholder="e.g. ADMIN001"
                disabled={isSubmitting}
                minLength={5}
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={adminLogin.password}
                onChange={(e) =>
                  setAdminLogin((p) => ({ ...p, password: e.target.value }))
                }
                placeholder="Admin password"
                disabled={isSubmitting}
                minLength={6}
                autoComplete="current-password"
                required
              />
            </label>
            <p className="field-hint">
              Use credentials assigned by the college office.
            </p>
            <button
              type="submit"
              className="btn primary full-width"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Opening panel…" : "Enter Admin Panel →"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

export default AuthPage;
