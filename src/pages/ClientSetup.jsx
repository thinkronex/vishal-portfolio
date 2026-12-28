
import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { LockKeyhole, Eye, EyeOff, CheckCircle } from "lucide-react";


const API_URL = "https://vishal-backend-ypnc.onrender.com/api/client-auth";

function ClientSetup() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!token) {
      setMessage("Invalid invitation link. Please contact Vishal.");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/setup-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Password setup failed.");
      }

      setSuccess(true);
      setMessage("Your password has been created successfully.");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>VISHAL.</div>

        <div style={styles.icon}>
          {success ? (
            <CheckCircle size={30} />
          ) : (
            <LockKeyhole size={30} />
          )}
        </div>

        <h1 style={styles.heading}>
          {success ? "You're all set." : "Create your password"}
        </h1>

        <p style={styles.description}>
          {success
            ? "Your client account is ready. You can now log in."
            : "Set up a secure password to access your personal coaching plans."}
        </p>

        {!success && (
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>NEW PASSWORD</label>

            <div style={styles.passwordWrapper}>
              <input
                style={styles.input}
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />

              <button
                type="button"
                style={styles.eyeButton}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            <label style={styles.label}>CONFIRM PASSWORD</label>

            <input
              style={styles.input}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password again"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            {message && (
              <p style={styles.message}>{message}</p>
            )}

            <button
              type="submit"
              style={styles.submit}
              disabled={loading}
            >
              {loading ? "CREATING PASSWORD..." : "CREATE PASSWORD"}
            </button>
          </form>
        )}

        {success && (
          <>
            <p style={styles.successMessage}>{message}</p>

            <button
              style={styles.submit}
              onClick={() => navigate("/client-login")}
            >
              GO TO CLIENT LOGIN
            </button>
          </>
        )}

        {!token && !success && (
          <p style={styles.message}>
            No invitation token was found in this link.
          </p>
        )}

        <p style={styles.footer}>
          PERSONAL TRAINING · VISHAL
        </p>
      </div>
    </main>
  );
}

const styles = {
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
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px",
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
  successMessage: {
    color: "#39805b",
    textAlign: "center",
    fontSize: "14px",
  },
  footer: {
    textAlign: "center",
    fontSize: "10px",
    letterSpacing: "2px",
    color: "#999",
    marginTop: "32px",
  },
};

export default ClientSetup;
