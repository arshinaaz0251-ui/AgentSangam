import {
  CheckCircle,
  GitBranch,
  FileCheck,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import SeverityChart from "./SeverityChart";
import ReviewerVerdict from "./ReviewerVerdict";

export default function ReportOverview({
  report,
  findings,
}) {
  const review = report.review || {};

  const limited =
    report.status === "completed_with_limitations";

  const limitations = [
    ...(report.code_analysis?.report?.limitations || []),
    ...(report.security_analysis?.report?.limitations || []),
    ...(review.limitations || []),
  ];

  const metrics = [
    {
      icon: GitBranch,
      label: "Repository",
      value: report.repository || "Unavailable",
    },
    {
      icon: FileCheck,
      label: "Accepted Findings",
      value: findings.length,
    },
    {
      icon: RefreshCw,
      label: "Revision Rounds",
      value: report.revision_count ?? "Unavailable",
    },
  ];

  return (
    <>
      <div className="rp-overview-grid">
        <section className="rp-panel">
          <div className="rp-success-heading">
            <div className="rp-verdict-icon">
              {limited ? (
                <AlertCircle size={30} />
              ) : (
                <CheckCircle size={30} />
              )}
            </div>

            <div>
              <h2>
                {limited
                  ? "Completed with Limitations"
                  : "Analysis Completed"}
              </h2>

              <p>
                {limited
                  ? "Some findings remain unresolved."
                  : "All workflow stages have finished."}
              </p>
            </div>
          </div>

          <div className="rp-metrics">
            {metrics.map(({ icon: Icon, label, value }) => (
              <div className="rp-metric" key={label}>
                <Icon size={22} />

                <div>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="rp-overview-right">
          <SeverityChart findings={findings} />
          <ReviewerVerdict review={review} />
        </div>
      </div>

      <section className="rp-panel rp-objective">
        <h2>Mission Objective</h2>
        <p>{report.goal}</p>

        {report.plan?.project_summary && (
          <>
            <h3>Repository Summary</h3>
            <p>{report.plan.project_summary}</p>
          </>
        )}
      </section>

      <section className="rp-panel">
        <h2>Analysis Limitations</h2>

        <p>
          This is a static review of selected source files,
          not a guarantee that the entire repository is
          free of issues.
        </p>

        {[...new Set(limitations)].map((item, index) => (
          <p key={index}>• {item}</p>
        ))}
      </section>
    </>
  );
}