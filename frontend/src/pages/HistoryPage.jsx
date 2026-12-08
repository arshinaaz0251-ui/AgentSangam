import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Search,
  RefreshCw,
  History,
  Plus,
} from "lucide-react";

import { Link } from "react-router-dom";

import DashboardLayout from "../components/layout/DashboardLayout";

import RecentAnalyses from "../components/dashboard/RecentAnalyses";

import { getAnalysisHistory } from "../services/analysisApi";

import "../styles/dashboard.css";
import "../styles/history.css";

export default function HistoryPage() {

  const [analyses, setAnalyses] = useState([]);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("all");

  const [sort, setSort] = useState("newest");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {

    let active = true;

    async function loadHistory() {

      try {

        const data = await getAnalysisHistory();

        if (active) {

          setAnalyses(data.analyses || []);
          setError("");

        }

      } catch (err) {

        if (active) {
          setError(err.message);
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    }

    loadHistory();

    return () => {
      active = false;
    };

  }, [refreshKey]);

  const filteredAnalyses = useMemo(() => {

    const query = search.trim().toLowerCase();

    return analyses

      .filter((analysis) => {

        const matchesSearch = (
          `${analysis.repository_url} ${analysis.goal}`
        ).toLowerCase().includes(query);

        const matchesStatus =
          status === "all" ||
          analysis.status === status;

        return matchesSearch && matchesStatus;

      })

      .sort((a, b) => {

        const first = new Date(a.created_at).getTime();

        const second = new Date(b.created_at).getTime();

        return sort === "newest"
          ? second - first
          : first - second;

      });

  }, [analyses, search, status, sort]);

  function refresh() {

    setLoading(true);
    setRefreshKey((value) => value + 1);

  }

  return (

    <DashboardLayout>

      <div className="as-dashboard-content">

        <header className="as-dashboard-header">

          <div className="as-dashboard-heading">

            <div className="as-history-heading">

              <History size={30} />

              <h1>Mission History</h1>

            </div>

            <p>
              Explore and manage your previous
              repository analyses.
            </p>

          </div>

          <Link
            to="/new-analysis"
            className="as-primary-button"
          >

            <Plus size={18} />

            New Analysis

          </Link>

        </header>

        <div className="as-history-toolbar">

          <div className="as-history-search">

            <Search size={19} />

            <input
              type="search"
              placeholder="Search repository or goal..."
              aria-label="Search analyses"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
          >

            <option value="all">
              All Statuses
            </option>

            <option value="completed">
              Completed
            </option>

            <option value="completed_with_limitations">
              With Limitations
            </option>

            <option value="running">
              In Progress
            </option>

            <option value="queued">
              Queued
            </option>

            <option value="failed">
              Failed
            </option>

            <option value="cancelled">
              Cancelled
            </option>

          </select>

          <select
            aria-label="Sort analyses"
            value={sort}
            onChange={(event) =>
              setSort(event.target.value)
            }
          >

            <option value="newest">
              Newest First
            </option>

            <option value="oldest">
              Oldest First
            </option>

          </select>

          <button
            className="as-history-refresh"
            onClick={refresh}
            disabled={loading}
            aria-label="Refresh history"
          >

            <RefreshCw
              size={18}
              className={
                loading ? "as-history-spinning" : ""
              }
            />

          </button>

        </div>

        {loading ? (

          <div
            className="as-recent-panel"
            role="status"
          >
            Loading mission history...
          </div>

        ) : error ? (

          <div
            className="as-recent-panel"
            role="alert"
            style={{ color: "#ef4444" }}
          >

            {error}

            <button
              onClick={refresh}
              className="as-primary-button"
              style={{ marginLeft: "12px" }}
            >

              Try Again

            </button>

          </div>

        ) : (

          <RecentAnalyses
            analyses={filteredAnalyses}
            historyMode
          />

        )}

        <footer className="as-dashboard-footer">

          <span>AgentSangam © 2026</span>

          <span>Multiple Minds. One Mission.</span>

        </footer>

      </div>

    </DashboardLayout>

  );
}