/*
From Uiverse.io by Smit-Prajapati
https://uiverse.io/Smit-Prajapati/quick-panther-98
MIT License, Copyright (c) Smit-Prajapati
*/

import { useState } from "react";

import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Network,
  LayoutDashboard,
  PlusCircle,
  Activity,
  History,
  FileText,
  Settings,
  LogOut,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

import "../../styles/dashboard-sidebar.css";

const navigation = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "New Analysis",
    path: "/new-analysis",
    icon: PlusCircle,
  },
  {
    label: "Mission Control",
    path: "/mission-control",
    icon: Activity,
  },
  {
    label: "History",
    path: "/history",
    icon: History,
  },
  {
    label: "Reports",
    path: "/report",
    icon: FileText,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function DashboardSidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, signout } = useAuth();

  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  const initials = (user?.name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const activeIndex = navigation.findIndex(
    ({ path }) =>
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
  );

  async function handleSignout() {
    setSigningOut(true);
    setError("");

    try {
      await signout();

      navigate("/signin", {
        replace: true,
      });

    } catch (err) {
      setError(err.message);

    } finally {
      setSigningOut(false);
    }
  }

  return (
    <aside className="as-sidebar">

      <NavLink to="/" className="as-sidebar-brand">

        <div className="as-sidebar-logo">
          <Network size={24} />
        </div>

        <div className="as-sidebar-brand-name">
          Agent<span>Sangam</span>
        </div>

      </NavLink>

      <div className="as-sidebar-divider" />

      <p className="as-sidebar-section-title">
        WORKSPACE
      </p>

      <nav
        className="as-sidebar-navigation"
        aria-label="Workspace navigation"
        style={{
          "--as-total-items": navigation.length,
          "--as-active-index": Math.max(activeIndex, 0),
        }}
      >

        {navigation.map(
          ({ label, path, icon: Icon }) => (

            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `as-sidebar-link ${
                  isActive ? "as-active" : ""
                }`
              }
            >

              <Icon size={20} strokeWidth={1.8} />

              <span>{label}</span>

            </NavLink>
          )
        )}

        <div
          className="as-sidebar-glider-container"
          aria-hidden="true"
        >
          <div
            className="as-sidebar-glider"
            style={{
              opacity: activeIndex === -1 ? 0 : 1,
            }}
          />
        </div>

      </nav>

      <div className="as-sidebar-bottom">

        <div className="as-sidebar-divider" />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 8px",
          }}
        >

          <div
            style={{
              width: "38px",
              height: "38px",
              flexShrink: 0,
              borderRadius: "12px",
              display: "grid",
              placeItems: "center",
              background:
                "linear-gradient(135deg, #8b5cf6, #6366f1)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "13px",
            }}
          >
            {initials}
          </div>

          <div style={{ minWidth: 0 }}>

            <strong
              style={{
                display: "block",
                fontSize: "13px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {user?.name || "User"}
            </strong>

            <small
              style={{
                display: "block",
                fontSize: "11px",
                opacity: 0.65,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {user?.email}
            </small>

          </div>

        </div>

        <button
          type="button"
          className="as-sidebar-link"
          onClick={handleSignout}
          disabled={signingOut}
          style={{
            width: "100%",
            border: "none",
            background: "transparent",
            color: "#ef4444",
            cursor: signingOut ? "wait" : "pointer",
            fontFamily: "inherit",
            textAlign: "left",
          }}
        >

          <LogOut size={19} />

          <span>
            {signingOut ? "Signing Out..." : "Sign Out"}
          </span>

        </button>

        {error && (
          <small role="alert" style={{ color: "#ef4444" }}>
            {error}
          </small>
        )}

        <div className="as-sidebar-divider" />

        <div className="as-sidebar-tagline">

          <Network size={18} />

          <div>
            <strong>AgentSangam</strong>
            <small>Multiple Minds. One Mission.</small>
          </div>

        </div>

      </div>

    </aside>
  );
}