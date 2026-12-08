import { Link } from "react-router-dom";
import {
  Home,
  Download,
  GitBranch,
  ArrowLeft,
} from "lucide-react";

export default function ReportHeader({ job, report, id }) {
  function exportReport() {
    const blob = new Blob(
      [JSON.stringify(report, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `AgentSangam-${id}.json`;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <header className="rp-header">
      <div className="rp-heading">
        <Link
          to="/dashboard"
          className="rp-icon-btn"
          aria-label="Dashboard"
        >
          <Home size={22} />
        </Link>

        <div>
          <span className="rp-eyebrow">
            AGENTSANGAM INTELLIGENCE REPORT
          </span>

          <h1>Analysis Report</h1>

          <div className="rp-repository">
            <GitBranch size={17} />

            {job.repository_url?.replace(
              "https://github.com/",
              ""
            ) || report.repository}

            <span className="rp-status">
              {job.status.replaceAll("_", " ")}
            </span>
          </div>
        </div>
      </div>

      <div className="rp-actions">
        <Link
          to={`/analysis/${id}/live`}
          className="rp-secondary"
        >
          <ArrowLeft size={17} />
          Mission Control
        </Link>

        <button
          className="rp-primary"
          onClick={exportReport}
        >
          <Download size={17} />
          Export Report
        </button>
      </div>
    </header>
  );
}