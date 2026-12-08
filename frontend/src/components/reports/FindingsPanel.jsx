import { useState } from "react";
import { FileCode, CheckCircle } from "lucide-react";

export default function FindingsPanel({ findings }) {
  const [filter, setFilter] = useState("all");

  const filters = [
    "all",
    "critical",
    "high",
    "medium",
    "low",
  ];

  const visibleFindings = findings.filter(
    (finding) =>
      filter === "all" || finding.severity === filter
  );

  return (
    <section className="rp-panel">
      <div className="rp-section-heading">
        <h2>Accepted Findings</h2>
        <span>{findings.length} findings</span>
      </div>

      <div className="rp-filters">
        {filters.map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={filter === item ? "rp-selected" : ""}
            aria-pressed={filter === item}
          >
            {item}
          </button>
        ))}
      </div>

      {visibleFindings.length === 0 && (
        <div className="rp-empty">
          <CheckCircle size={36} />
          <h3>No accepted findings in this category</h3>
          <p>
            This does not guarantee the absence of issues.
          </p>
        </div>
      )}

      <div className="rp-finding-list">
        {visibleFindings.map((finding, index) => (
          <article
            className="rp-finding"
            key={finding.finding_id || index}
          >
            <div className="rp-finding-top">
              <span
                className={`rp-severity rp-${finding.severity}`}
              >
                {finding.severity}
              </span>

              <span className="rp-category">
                {finding.category?.replaceAll("_", " ")}
              </span>
            </div>

            <h3>{finding.title}</h3>

            <div className="rp-file">
              <FileCode size={16} />

              {finding.file_path}

              <span>
                Lines {finding.start_line}–
                {finding.end_line}
              </span>
            </div>

            <p>{finding.explanation}</p>

            <div className="rp-agent-label">
              {finding.agent || "Reviewed finding"}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}