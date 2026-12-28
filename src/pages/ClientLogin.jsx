
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  Mail,
  CheckCircle,
} from "lucide-react";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api/client-auth";

function ClientLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token) {
        throw new Error("Login succeeded, but no login token was returned.");
      }

      localStorage.setItem("vishalClientToken", data.token);

      if (data.client) {
        localStorage.setItem(
          "vishalClient",
          JSON.stringify(data.client)
        );
      }

      navigate("/client-dashboard");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={styles.page}>
      <div style={styles.card}>
  <button
    type="button"
    onClick={() => navigate("/")}
    style={styles.backButton}
  >
    ← Back to Website
  </button>

  <div style={styles.logo}>VISHAL.</div>
        <div style={styles.icon}>
          <LockKeyhole size={30} />
        </div>

        <h1 style={styles.heading}>Welcome back.</h1>

        <p style={styles.description}>
          Sign in to access your personal workout and nutrition plans.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>EMAIL ADDRESS</label>

          <div style={styles.inputWrapper}>
            <Mail size={18} style={styles.inputIcon} />

            <input
              style={styles.inputWithIcon}
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label style={styles.label}>PASSWORD</label>

          <div style={styles.passwordWrapper}>
            <input
              style={styles.input}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              style={styles.eyeButton}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          {message && (
            <p style={styles.message}>{message}</p>
          )}

          <button
            type="submit"
            style={{
              ...styles.submit,
              opacity: loading ? 0.7 : 1,
            }}
            disabled={loading}
          >
            {loading ? "SIGNING IN..." : "SIGN IN"}
          </button>
        </form>

        <div style={styles.note}>
          <CheckCircle size={15} />
          <span>
            Your account must be approved by Vishal before you can log in.
          </span>
        </div>

        <p style={styles.footer}>
          PERSONAL TRAINING · VISHAL
        </p>
      </div>
    </main>
  );
}

const styles = {
  backButton: {
  display: "block",
  border: "none",
  background: "transparent",
  color: "#a47d54",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  padding: "0",
  marginBottom: "28px",
  fontFamily: "'DM Sans', sans-serif",
},
  page: {
    minHeight: "100vh",
    background: "#f7f5f0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    fontFamily: "'DM Sans', sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "440px",
    background: "#ffffff",
    padding: "42px 32px",
    borderRadius: "16px",
    boxShadow: "0 15px 50px rgba(0,0,0,0.06)",
    boxSizing: "border-box",
  },
  logo: {
    textAlign: "center",
    fontFamily: "'Playfair Display', serif",
    fontSize: "27px",
    letterSpacing: "4px",
    marginBottom: "32px",
    color: "#25231f",
  },
  icon: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: "#f5efe5",
    color: "#a47d54",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 22px",
  },
  heading: {
    textAlign: "center",
    fontSize: "27px",
    color: "#25231f",
    marginBottom: "10px",
  },
  description: {
    textAlign: "center",
    color: "#77736d",
    fontSize: "14px",
    lineHeight: 1.7,
    marginBottom: "30px",
  },
  label: {
    display: "block",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1px",
    marginBottom: "9px",
    marginTop: "18px",
    color: "#55504a",
  },
  inputWrapper: {
    position: "relative",
  },
  inputIcon: {
    position: "absolute",
    left: "13px",
    top: "14px",
    color: "#999",
  },
  inputWithIcon: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px 14px 14px 42px",
    border: "1px solid #e5e0d8",
    borderRadius: "7px",
    fontSize: "14px",
    outline: "none",
    background: "#fff",
    color: "#25231f",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px",
    paddingRight: "45px",
    border: "1px solid #e5e0d8",
    borderRadius: "7px",
    fontSize: "14px",
    outline: "none",
    background: "#fff",
    color: "#25231f",
  },
  passwordWrapper: {
    position: "relative",
  },
  eyeButton: {
    position: "absolute",
    right: "12px",
    top: "12px",
    border: "none",
    background: "transparent",
    color: "#777",
    cursor: "pointer",
  },
  submit: {
    width: "100%",
    padding: "16px",
    background: "#a47d54",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    marginTop: "24px",
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "1px",
    cursor: "pointer",
  },
  message: {
    color: "#b54747",
    fontSize: "13px",
    marginTop: "14px",
  },
  note: {
    display: "flex",
    alignItems: "flex-start",
    gap: "9px",
    color: "#77736d",
    fontSize: "12px",
    lineHeight: 1.6,
    marginTop: "22px",
  },
  footer: {
    textAlign: "center",
    fontSize: "10px",
    letterSpacing: "2px",
    color: "#999",
    marginTop: "32px",
  },
};

export default ClientLogin;
