import {
  ArrowUpRight,
  GitFork,
  FolderOpen,
  Clock,
} from "lucide-react";

import { Link } from "react-router-dom";
import { motion } from "motion/react";

export default function RecentAnalyses({
  analyses = [],
  historyMode = false,
}) {

  function formatStatus(status) {

    const labels = {
      completed: "Completed",
      completed_with_limitations: "With Limitations",
      running: "In Progress",
      queued: "Queued",
      failed: "Failed",
      cancelled: "Cancelled",
    };

    return labels[status] || status;
  }

  function formatDate(date) {

    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  }

  function getAnalysisLink(analysis) {

    const id = encodeURIComponent(
      analysis.analysis_id
    );

    if (
      analysis.status === "completed" ||
      analysis.status === "completed_with_limitations"
    ) {

      return `/analysis/${id}/report`;

    }

    return `/mission-control?analysisId=${id}`;
  }

  return (

    <motion.section
      className="as-recent-panel"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >

      <div className="as-panel-header">

        <div>

          <h2>
            {historyMode
              ? "All Missions"
              : "Recent Analyses"}
          </h2>

          <p>
            {historyMode
              ? `${analyses.length} matching analyses`
              : "Track your latest repository missions."}
          </p>

        </div>

        {!historyMode && (

          <Link
            to="/history"
            className="as-view-all"
          >
            View All
            <ArrowUpRight size={16} />
          </Link>

        )}

      </div>

      {analyses.length === 0 ? (

        <div className="as-empty-state">

          <div className="as-empty-icon">
            <FolderOpen size={32} />
          </div>

          <h3>
            {historyMode
              ? "No matching analyses"
              : "No analyses yet"}
          </h3>

          <p>
            {historyMode
              ? "Try changing your search or status filter."
              : "Launch your first mission and let our four AI agents review your repository."}
          </p>

          <Link
            to="/new-analysis"
            className="as-primary-button"
          >
            Start New Analysis
            <ArrowUpRight size={17} />
          </Link>

        </div>

      ) : (

        <div className="as-table-wrapper">

          <table className="as-analysis-table">

            <thead>

              <tr>

                <th>Repository</th>
                <th>Goal</th>
                <th>Status</th>
                <th>Findings</th>
                <th>Date</th>
                <th>Action</th>

              </tr>

            </thead>

            <tbody>

              {analyses.map((analysis) => (

                <tr key={analysis.analysis_id}>

                  <td>

                    <Link
                      to={getAnalysisLink(analysis)}
                      className="as-repository-cell"
                      style={{
                        color: "var(--dash-text)",
                        textDecoration: "none",
                      }}
                    >

                      <GitFork size={18} />

                      <span>

                        {analysis.repository ||
                          analysis.repository_url?.replace(
                            "https://github.com/",
                            ""
                          )}

                      </span>

                    </Link>

                  </td>

                  <td>

                    <div
                      title={analysis.goal}
                      style={{
                        maxWidth: "260px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >

                      {analysis.goal}

                    </div>

                  </td>

                  <td>

                    <span
                      className={`as-status as-status-${analysis.status}`}
                    >

                      <span className="as-status-dot" />

                      {formatStatus(analysis.status)}

                    </span>

                  </td>

                  <td>
                    {analysis.findings ?? "—"}
                  </td>

                  <td>

                    <div className="as-date-cell">

                      <Clock size={13} />

                      {formatDate(
                        analysis.created_at
                      )}

                    </div>

                  </td>

                  <td>

                    <Link
                      to={getAnalysisLink(analysis)}
                      className="as-view-all"
                    >

                      {[
                        "completed",
                        "completed_with_limitations"
                      ].includes(analysis.status)
                        ? "View Report"
                        : "View Mission"}

                      <ArrowUpRight size={15} />

                    </Link>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </motion.section>

  );
}