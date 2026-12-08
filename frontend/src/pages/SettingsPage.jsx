import { useEffect, useState } from "react";

import {
  Settings,
  UserRound,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Palette,
  Sun,
  Moon,
  Monitor,
  Cpu,
  Users,
  GitBranch,
  LogOut,
  Save,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  Laptop,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { motion } from "motion/react";

import DashboardLayout from "../components/layout/DashboardLayout";

import useAuth from "../hooks/useAuth";
import useTheme from "../hooks/useTheme";

import {
  changePassword,
  getSessions,
  signoutOtherSessions,
} from "../services/authApi";

import "../styles/dashboard.css";
import "../styles/settings.css";


function SettingsCard({
  icon: Icon,
  title,
  description,
  children,
}) {

  return (

    <motion.section
      className="as-settings-card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >

      <div className="as-settings-card-header">

        <div className="as-settings-icon">
          <Icon size={22} />
        </div>

        <div>

          <h2>{title}</h2>

          <p>{description}</p>

        </div>

      </div>

      <div className="as-settings-card-body">

        {children}

      </div>

    </motion.section>

  );
}


function Message({ message }) {

  if (!message) return null;

  const Icon = message.type === "success"
    ? CheckCircle2
    : AlertCircle;

  return (

    <div
      className={`as-settings-message ${message.type}`}
      role={
        message.type === "error"
          ? "alert"
          : "status"
      }
    >

      <Icon size={18} />

      <span>{message.text}</span>

    </div>

  );
}


function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
}) {

  const [visible, setVisible] = useState(false);

  return (

    <label className="as-settings-field">

      <span>{label}</span>

      <div className="as-settings-input-wrapper">

        <LockKeyhole size={18} />

        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          autoComplete={autoComplete}
          required
          maxLength={128}
          placeholder={label}
        />

        <button
          type="button"
          className="as-settings-eye"
          onClick={() => setVisible(!visible)}
          aria-label={
            visible
              ? "Hide password"
              : "Show password"
          }
        >

          {visible
            ? <EyeOff size={18} />
            : <Eye size={18} />}

        </button>

      </div>

    </label>

  );
}


const themes = [

  {
    value: "light",
    label: "Light",
    description: "Bright and minimal",
    icon: Sun,
  },

  {
    value: "dark",
    label: "Dark",
    description: "Immersive workspace",
    icon: Moon,
  },

  {
    value: "system",
    label: "System",
    description: "Follow your device",
    icon: Monitor,
  },

];


export default function SettingsPage() {

  const navigate = useNavigate();

  const {
    user,
    updateProfile,
    signout,
  } = useAuth();

  const {
    theme,
    setTheme,
    resolvedTheme,
  } = useTheme();

  const [name, setName] = useState(
    user?.name || ""
  );

  const [profileSaving, setProfileSaving] =
    useState(false);

  const [profileMessage, setProfileMessage] =
    useState(null);

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [passwordSaving, setPasswordSaving] =
    useState(false);

  const [passwordMessage, setPasswordMessage] =
    useState(null);

  const [sessions, setSessions] =
    useState(null);

  const [sessionsLoading, setSessionsLoading] =
    useState(true);

  const [sessionsMessage, setSessionsMessage] =
    useState(null);

  const [revoking, setRevoking] =
    useState(false);

  const [signingOut, setSigningOut] =
    useState(false);

  const [signoutMessage, setSignoutMessage] =
    useState(null);


  useEffect(() => {

    let active = true;

    async function loadSessions() {

      try {

        const result = await getSessions();

        if (active) {
          setSessions(result.active_sessions);
        }

      } catch (error) {

        if (active) {

          setSessionsMessage({
            type: "error",
            text: error.message,
          });

        }

      } finally {

        if (active) {
          setSessionsLoading(false);
        }

      }

    }

    loadSessions();

    return () => {
      active = false;
    };

  }, []);


  async function refreshSessions() {

    setSessionsLoading(true);

    try {

      const result = await getSessions();

      setSessions(result.active_sessions);

    } catch (error) {

      setSessionsMessage({
        type: "error",
        text: error.message,
      });

    } finally {

      setSessionsLoading(false);

    }

  }


  async function handleProfileSave(event) {

    event.preventDefault();

    setProfileMessage(null);

    if (name.trim().length < 2) {

      setProfileMessage({
        type: "error",
        text: "Please enter a valid name.",
      });

      return;
    }

    setProfileSaving(true);

    try {

      const updatedUser =
        await updateProfile(name.trim());

      setName(updatedUser.name);

      setProfileMessage({
        type: "success",
        text: "Profile updated successfully.",
      });

    } catch (error) {

      setProfileMessage({
        type: "error",
        text: error.message,
      });

    } finally {

      setProfileSaving(false);

    }

  }


  async function handlePasswordChange(event) {

    event.preventDefault();

    setPasswordMessage(null);

    if (newPassword.length < 8) {

      setPasswordMessage({
        type: "error",
        text: "Password must contain at least 8 characters.",
      });

      return;
    }

    if (newPassword !== confirmPassword) {

      setPasswordMessage({
        type: "error",
        text: "New passwords do not match.",
      });

      return;
    }

    if (currentPassword === newPassword) {

      setPasswordMessage({
        type: "error",
        text: "Choose a different password.",
      });

      return;
    }

    setPasswordSaving(true);

    try {

      const result = await changePassword(
        currentPassword,
        newPassword
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setPasswordMessage({
        type: "success",
        text: result.message,
      });

      await refreshSessions();

    } catch (error) {

      setPasswordMessage({
        type: "error",
        text: error.message,
      });

    } finally {

      setPasswordSaving(false);

    }

  }


  async function handleRevokeSessions() {

    const confirmed = window.confirm(
      "Sign out all other sessions? Your current session will remain active."
    );

    if (!confirmed) return;

    setRevoking(true);
    setSessionsMessage(null);

    try {

      const result =
        await signoutOtherSessions();

      setSessionsMessage({
        type: "success",
        text: `${result.revoked_sessions} other session(s) signed out.`,
      });

      await refreshSessions();

    } catch (error) {

      setSessionsMessage({
        type: "error",
        text: error.message,
      });

    } finally {

      setRevoking(false);

    }

  }


  async function handleSignout() {

    setSigningOut(true);
    setSignoutMessage(null);

    try {

      await signout();

      navigate("/signin", {
        replace: true,
      });

    } catch (error) {

      setSignoutMessage({
        type: "error",
        text: error.message,
      });

    } finally {

      setSigningOut(false);

    }

  }


  const initials = (user?.name || "Engineer")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");


  return (

    <DashboardLayout>

      <div className="as-dashboard-content as-settings-page">

        {/* PAGE HEADER */}

        <header className="as-dashboard-header">

          <div>

            <div className="as-settings-heading">

              <Settings size={30} />

              <h1>Settings</h1>

            </div>

            <p>
              Personalize and manage your AgentSangam workspace.
            </p>

          </div>

        </header>


        {/* PROFILE BANNER */}

        <div className="as-settings-profile-banner">

          <div className="as-settings-avatar">

            {initials}

          </div>

          <div className="as-settings-profile-info">

            <h2>{user?.name}</h2>

            <p>{user?.email}</p>

            <span className="as-settings-account-label">

              <span />

              AgentSangam Member

            </span>

          </div>

        </div>


        {/* PROFILE SETTINGS */}

        <SettingsCard
          icon={UserRound}
          title="Profile Information"
          description="Manage your personal account information."
        >

          <form
            className="as-settings-form"
            onSubmit={handleProfileSave}
          >

            <label className="as-settings-field">

              <span>Full Name</span>

              <div className="as-settings-input-wrapper">

                <UserRound size={18} />

                <input
                  type="text"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  minLength={2}
                  maxLength={100}
                  required
                  autoComplete="name"
                />

              </div>

            </label>


            <label className="as-settings-field">

              <span>Email Address</span>

              <div className="as-settings-input-wrapper readonly">

                <Mail size={18} />

                <input
                  type="email"
                  value={user?.email || ""}
                  readOnly
                />

                <LockKeyhole size={15} />

              </div>

              <small>
                Your registered email address is read-only.
              </small>

            </label>

            <Message message={profileMessage} />

            <div className="as-settings-actions">

              <button
                type="submit"
                className="as-primary-button"
                disabled={
                  profileSaving ||
                  name.trim() === user?.name
                }
              >

                <Save size={17} />

                {profileSaving
                  ? "Saving..."
                  : "Save Changes"}

              </button>

            </div>

          </form>

        </SettingsCard>


        {/* APPEARANCE */}

        <SettingsCard
          icon={Palette}
          title="Appearance"
          description="Customize the look of your workspace."
        >

          <div className="as-settings-theme-grid">

            {themes.map((item) => {

              const Icon = item.icon;

              return (

                <button
                  key={item.value}
                  type="button"
                  className={`as-settings-theme-option ${
                    theme === item.value
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => setTheme(item.value)}
                  aria-pressed={theme === item.value}
                >

                  <div className={`as-theme-preview ${item.value}`}>

                    <div className="as-theme-preview-sidebar" />

                    <div className="as-theme-preview-main">

                      <span />

                      <div>

                        <i />
                        <i />
                        <i />

                      </div>

                      <span />

                    </div>

                  </div>

                  <div className="as-theme-option-label">

                    <Icon size={19} />

                    <strong>{item.label}</strong>

                    {theme === item.value && (

                      <CheckCircle2
                        size={17}
                        className="as-theme-selected-icon"
                      />

                    )}

                  </div>

                  <small>{item.description}</small>

                </button>

              );

            })}

          </div>

          <p className="as-settings-note">

            Active appearance: {resolvedTheme}.
            Your preference is saved automatically on this browser.

          </p>

        </SettingsCard>


        {/* CHANGE PASSWORD */}

        <SettingsCard
          icon={ShieldCheck}
          title="Account Security"
          description="Update your password and protect your account."
        >

          <form
            className="as-settings-form"
            onSubmit={handlePasswordChange}
          >

            <PasswordField
              label="Current Password"
              value={currentPassword}
              onChange={setCurrentPassword}
              autoComplete="current-password"
            />

            <PasswordField
              label="New Password"
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
            />

            <PasswordField
              label="Confirm New Password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
            />

            <p className="as-settings-note">

              Use at least 8 characters.
              Changing your password signs out other sessions.

            </p>

            <Message message={passwordMessage} />

            <div className="as-settings-actions">

              <button
                type="submit"
                className="as-primary-button"
                disabled={
                  passwordSaving ||
                  !currentPassword ||
                  !newPassword ||
                  !confirmPassword
                }
              >

                <LockKeyhole size={17} />

                {passwordSaving
                  ? "Updating..."
                  : "Change Password"}

              </button>

            </div>

          </form>

        </SettingsCard>


        {/* SESSION MANAGEMENT */}

        <SettingsCard
          icon={Laptop}
          title="Active Sessions"
          description="Manage access to your AgentSangam account."
        >

          <div className="as-settings-session-row">

            <div className="as-session-device">

              <Laptop size={24} />

              <div>

                <strong>Current Browser</strong>

                <p>Your current signed-in session</p>

              </div>

            </div>

            <span className="as-session-active">

              <span />

              Active

            </span>

          </div>

          <div className="as-settings-session-summary">

            <div>

              <strong>

                {sessionsLoading
                  ? "Checking..."
                  : sessions === null
                    ? "Unavailable"
                    : `${sessions} active session(s)`}

              </strong>

              <p>
                Includes your current session.
              </p>

            </div>

            <button
              type="button"
              className="as-settings-secondary-button"
              onClick={refreshSessions}
              disabled={sessionsLoading}
            >

              <RefreshCw size={16} />

              Refresh

            </button>

          </div>

          <Message message={sessionsMessage} />

          <div className="as-settings-actions">

            <button
              type="button"
              className="as-settings-danger-button"
              onClick={handleRevokeSessions}
              disabled={
                revoking ||
                sessionsLoading ||
                sessions === null ||
                sessions <= 1
              }
            >

              <LogOut size={17} />

              {revoking
                ? "Signing out..."
                : "Sign Out Other Sessions"}

            </button>

          </div>

        </SettingsCard>


        {/* AI CONFIGURATION */}

        <SettingsCard
          icon={Cpu}
          title="AI Configuration"
          description="Current project configuration. Managed by the application."
        >

          <div className="as-settings-config-row">

            <div>

              <Cpu size={19} />

              <span>AI Model</span>

            </div>

            <strong>Gemini 2.5 Flash</strong>

          </div>

          <div className="as-settings-config-row">

            <div>

              <Users size={19} />

              <span>Agent Team</span>

            </div>

            <strong>4 Specialized Agents</strong>

          </div>

          <div className="as-settings-config-row">

            <div>

              <GitBranch size={19} />

              <span>Maximum Revision Rounds</span>

            </div>

            <strong>1 Round</strong>

          </div>

          <div className="as-settings-config-row">

            <div>

              <ShieldCheck size={19} />

              <span>Repository Access</span>

            </div>

            <strong>Read-only</strong>

          </div>

          <p className="as-settings-note">

            These values describe the configured project defaults.
            They cannot be modified from this page.

          </p>

        </SettingsCard>


        {/* SIGN OUT */}

        <SettingsCard
          icon={LogOut}
          title="Account Session"
          description="Sign out of your current workspace."
        >

          <div className="as-settings-signout-row">

            <p>

              Your saved analyses will remain available
              when you sign in again.

            </p>

            <button
              type="button"
              className="as-settings-danger-button"
              onClick={handleSignout}
              disabled={signingOut}
            >

              <LogOut size={18} />

              {signingOut
                ? "Signing out..."
                : "Sign Out"}

            </button>

          </div>

          <Message message={signoutMessage} />

        </SettingsCard>


        <footer className="as-dashboard-footer">

          <span>AgentSangam © 2026</span>

          <span>Multiple Minds. One Mission.</span>

        </footer>

      </div>

    </DashboardLayout>

  );
}