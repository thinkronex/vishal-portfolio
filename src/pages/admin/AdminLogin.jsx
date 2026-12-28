
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dumbbell,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
} from "lucide-react";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://vishal-backend-ypnc.onrender.com/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      localStorage.setItem("vishalAdminToken", data.token);
      localStorage.setItem(
        "vishalAdmin",
        JSON.stringify(data.admin)
      );

      navigate("/admin/dashboard");
    } catch (error) {
      setMessage(
        error.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-brand">
        <Dumbbell size={25} />
        <span>
          VISHAL<span className="brand-dot">.</span>
        </span>
      </div>

      <section className="admin-login-card">
        <div className="admin-login-icon">
          <Dumbbell size={28} />
        </div>

        <span className="admin-eyebrow">
          ADMINISTRATION PORTAL
        </span>

        <h1>Welcome Back.</h1>

        <p className="admin-login-description">
          Sign in to manage your coaching platform and clients.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="admin-email">
            Email Address
          </label>

          <input
            id="admin-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="admin-password">
            Password
          </label>

          <div className="admin-password-field">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? (
              <>
                SIGNING IN <Loader2 size={17} />
              </>
            ) : (
              <>
                SIGN IN <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        {message && (
          <p
            className="admin-login-message"
            role="alert"
          >
            {message}
          </p>
        )}

        <div className="admin-login-footer">
          <span>SECURE ADMIN ACCESS</span>
          <span>VISHAL FITNESS</span>
        </div>
      </section>

      <p className="admin-copyright">
        © {new Date().getFullYear()} Vishal Fitness. All rights reserved.
      </p>
    </main>
  );
}

export default AdminLogin;
