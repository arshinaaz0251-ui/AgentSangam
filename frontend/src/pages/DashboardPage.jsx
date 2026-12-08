import { useEffect, useState } from "react";

import DashboardLayout from "../components/layout/DashboardLayout";

import DashboardHeader from "../components/dashboard/DashboardHeader";

import StatsCards from "../components/dashboard/StatsCards";

import RecentAnalyses from "../components/dashboard/RecentAnalyses";

import AgentStatus from "../components/dashboard/AgentStatus";

import { getDashboard } from "../services/analysisApi";

import useAuth from "../hooks/useAuth";

import "../styles/dashboard.css";

export default function DashboardPage() {

  const { user } = useAuth();

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;
    let busy = false;

    async function loadDashboard() {

      if (busy) return;

      busy = true;

      try {

        const result = await getDashboard();

        if (active) {

          setData(result);
          setError("");

        }

      } catch (err) {

        if (active) {
          setError(err.message);
        }

      } finally {

        busy = false;

        if (active) {
          setLoading(false);
        }

      }

    }

    loadDashboard();

    const timer = setInterval(
      loadDashboard,
      5000
    );

    return () => {

      active = false;
      clearInterval(timer);

    };

  }, [user?.id]);

  return (

    <DashboardLayout>

      <div className="as-dashboard-content">

        <DashboardHeader />

        <div>

          <h2 style={{
            fontSize: "22px",
            margin: "0 0 8px"
          }}>

            Welcome back, {user?.name || "Engineer"}!

          </h2>

          <p style={{
            color: "var(--dash-muted)",
            fontSize: "13px",
            margin: 0
          }}>

            Monitor your repository missions and
            AI-powered engineering insights.

          </p>

        </div>

        {loading && (
          <p role="status">
            Loading your dashboard...
          </p>
        )}

        {error && (

          <div
            className="as-recent-panel"
            role="alert"
            style={{ color: "#ef4444" }}
          >
            {error}
          </div>

        )}

        {data && (

          <>

            <StatsCards stats={data.stats} />

            <RecentAnalyses
              analyses={data.recent_analyses || []}
            />

          </>

        )}

        <AgentStatus />

        <footer className="as-dashboard-footer">

          <span>
            AgentSangam © 2026
          </span>

          <span>
            Multiple Minds. One Mission.
          </span>

        </footer>

      </div>

    </DashboardLayout>

  );
}