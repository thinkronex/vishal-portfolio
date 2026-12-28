
import { useState } from "react";
import {
  User,
  Building2,
  Globe,
  Save,
  Phone,
  Mail,
  Camera,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  AtSign,
} from "lucide-react";

import "./Settings.css";

const API_URL = "https://vishal-backend-ypnc.onrender.com/api";

async function readResponse(response) {
  const text = await response.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      text || `Server returned an invalid response (${response.status})`
    );
  }
}

function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
  placeholder,
}) {
  return (
    <div className="settings-field">
      <label>{label}</label>

      <div className="settings-input-icon">
        <Lock size={17} />

        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="new-password"
        />

        <button
          type="button"
          className="settings-password-toggle"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}

function Settings() {
  const [profile, setProfile] = useState({
    name: "Vishal",
    email: "",
    phone: "",
    specialization: "Personal Trainer",
  });

  const [business, setBusiness] = useState({
    name: "Vishal Fitness",
    location: "Mysore, Karnataka",
    whatsapp: "",
    instagram: "",
    website: "",
  });

  const [admin, setAdmin] = useState({
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [isSaving, setIsSaving] = useState(false);

  const updateProfile = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const updateBusiness = (field, value) => {
    setBusiness((prev) => ({ ...prev, [field]: value }));
  };

  const updateAdmin = (field, value) => {
    setAdmin((prev) => ({ ...prev, [field]: value }));
  };

  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const email = admin.email.trim();
    const currentPassword = admin.currentPassword;
    const newPassword = admin.newPassword;
    const confirmPassword = admin.confirmPassword;

    const changingEmail = Boolean(email);
    const changingPassword = Boolean(newPassword);

    if (!changingEmail && !changingPassword) {
      alert(
        "Enter a new admin email or password to update your admin account."
      );
      return;
    }

    if (!currentPassword) {
      alert("Enter your current admin password.");
      return;
    }

    if (changingEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert("Enter a valid admin email address.");
      return;
    }

    if (changingPassword && newPassword.length < 8) {
      alert("Your new password must contain at least 8 characters.");
      return;
    }

    if (changingPassword && newPassword !== confirmPassword) {
      alert("New password and confirmation do not match.");
      return;
    }

    if (!changingPassword && confirmPassword) {
      alert("Enter a new password or clear the confirmation field.");
      return;
    }

    const token = localStorage.getItem("vishalAdminToken");

    if (!token) {
      alert("Your admin session has expired. Please log in again.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(`${API_URL}/admin/account`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: email || undefined,
          currentPassword,
          newPassword: newPassword || undefined,
        }),
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update admin account.");
      }

      if (data.token) {
        localStorage.setItem("vishalAdminToken", data.token);
      }

      if (data.admin?.email) {
        localStorage.setItem("vishalAdminEmail", data.admin.email);
      }

      setAdmin({
        email: "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      alert(
        "Success! Your admin account has been updated. Your new credentials are ready to use."
      );
    } catch (error) {
      console.error("Admin account update error:", error);
      alert(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <span className="settings-eyebrow">
            PREFERENCES & CONFIGURATION
          </span>

          <h1>Settings</h1>

          <p>
            Manage your profile, business information and account security.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave}>
        {/* PERSONAL PROFILE */}

        <section className="settings-section">
          <div className="settings-section-heading">
            <div className="settings-heading-icon">
              <User size={21} />
            </div>

            <div>
              <h2>Personal Profile</h2>
              <p>Manage your trainer information.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <div className="settings-field">
              <label>Full Name</label>

              <input
                value={profile.name}
                onChange={(e) =>
                  updateProfile("name", e.target.value)
                }
                placeholder="Your name"
              />
            </div>

            <div className="settings-field">
              <label>Email Address</label>

              <input
                type="email"
                value={profile.email}
                onChange={(e) =>
                  updateProfile("email", e.target.value)
                }
                placeholder="your@email.com"
              />
            </div>

            <div className="settings-field">
              <label>Phone Number</label>

              <input
                value={profile.phone}
                onChange={(e) =>
                  updateProfile("phone", e.target.value)
                }
                placeholder="Enter phone number"
              />
            </div>

            <div className="settings-field">
              <label>Specialization</label>

              <input
                value={profile.specialization}
                onChange={(e) =>
                  updateProfile("specialization", e.target.value)
                }
                placeholder="Your specialization"
              />
            </div>
          </div>
        </section>

        {/* BUSINESS INFORMATION */}

        <section className="settings-section">
          <div className="settings-section-heading">
            <div className="settings-heading-icon">
              <Building2 size={21} />
            </div>

            <div>
              <h2>Business Information</h2>
              <p>Manage your public business details.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <div className="settings-field">
              <label>Business Name</label>

              <input
                value={business.name}
                onChange={(e) =>
                  updateBusiness("name", e.target.value)
                }
                placeholder="Business name"
              />
            </div>

            <div className="settings-field">
              <label>Location</label>

              <input
                value={business.location}
                onChange={(e) =>
                  updateBusiness("location", e.target.value)
                }
                placeholder="City, State"
              />
            </div>

            <div className="settings-field">
              <label>WhatsApp Number</label>

              <div className="settings-input-icon">
                <Phone size={17} />

                <input
                  value={business.whatsapp}
                  onChange={(e) =>
                    updateBusiness("whatsapp", e.target.value)
                  }
                  placeholder="WhatsApp number with country code"
                />
              </div>
            </div>

            <div className="settings-field">
              <label>Instagram Profile</label>

              <div className="settings-input-icon">
                <Camera size={17} />

                <input
                  value={business.instagram}
                  onChange={(e) =>
                    updateBusiness("instagram", e.target.value)
                  }
                  placeholder="Instagram profile URL"
                />
              </div>
            </div>

            <div className="settings-field full-width">
              <label>Website URL</label>

              <div className="settings-input-icon">
                <Globe size={17} />

                <input
                  value={business.website}
                  onChange={(e) =>
                    updateBusiness("website", e.target.value)
                  }
                  placeholder="https://yourwebsite.com"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ADMIN ACCOUNT SECURITY */}

        <section className="settings-section">
          <div className="settings-section-heading">
            <div className="settings-heading-icon">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2>Admin Account & Security</h2>
              <p>
                Manage the email and password used to access your admin dashboard.
              </p>
            </div>
          </div>

          <div className="settings-security-notice">
            <ShieldCheck size={19} />

            <div>
              <strong>Admin account security</strong>
              <p>
                Your current password is verified before account changes
                are saved securely.
              </p>
            </div>
          </div>

          <div className="settings-form-grid">
            <div className="settings-field full-width">
              <label>New Admin Gmail</label>

              <div className="settings-input-icon">
                <AtSign size={17} />

                <input
                  type="email"
                  value={admin.email}
                  onChange={(e) =>
                    updateAdmin("email", e.target.value)
                  }
                  placeholder="Enter new admin email address"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="settings-field full-width">
              <div className="settings-security-divider">
                <KeyRound size={17} />
                <span>Change Admin Password</span>
              </div>
            </div>

            <PasswordField
              label="Current Password"
              value={admin.currentPassword}
              onChange={(e) =>
                updateAdmin("currentPassword", e.target.value)
              }
              visible={showPasswords.current}
              onToggle={() => togglePassword("current")}
              placeholder="Enter current password"
            />

            <PasswordField
              label="New Password"
              value={admin.newPassword}
              onChange={(e) =>
                updateAdmin("newPassword", e.target.value)
              }
              visible={showPasswords.new}
              onToggle={() => togglePassword("new")}
              placeholder="Enter new password"
            />

            <PasswordField
              label="Confirm New Password"
              value={admin.confirmPassword}
              onChange={(e) =>
                updateAdmin("confirmPassword", e.target.value)
              }
              visible={showPasswords.confirm}
              onToggle={() => togglePassword("confirm")}
              placeholder="Confirm new password"
            />
          </div>
        </section>

        {/* SAVE SETTINGS */}

        <div className="settings-save-area">
          <p>
            <Mail size={15} />
            Only admin login credentials are currently connected to the backend.
          </p>

          <button
            type="submit"
            className="settings-save-button"
            disabled={isSaving}
          >
            <Save size={17} />
            {isSaving ? "Updating..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Settings;
