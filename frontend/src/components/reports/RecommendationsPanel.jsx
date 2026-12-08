import { Lightbulb } from "lucide-react";

export default function RecommendationsPanel({
  findings,
}) {
  return (
    <section className="rp-panel">
      <h2>Recommended Improvements</h2>

      <p>
        Suggested improvements from the reviewed findings.
        No repository files have been modified.
      </p>

      {findings.length === 0 && (
        <div className="rp-empty">
          No accepted recommendations available.
        </div>
      )}

      <div className="rp-finding-list">
        {findings.map((finding, index) => (
          <article
            className="rp-recommendation"
            key={finding.finding_id || index}
          >
            <div className="rp-recommendation-icon">
              <Lightbulb size={23} />
            </div>

            <div>
              <span
                className={`rp-severity rp-${finding.severity}`}
              >
                {finding.severity} severity
              </span>

              <h3>{finding.title}</h3>

              <div className="rp-file">
                {finding.file_path}
              </div>

              <p>
                {finding.suggested_improvement ||
                  "No specific improvement supplied."}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}