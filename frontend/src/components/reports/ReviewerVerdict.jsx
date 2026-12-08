import { ShieldCheck } from "lucide-react";

export default function ReviewerVerdict({ review }) {
  const needsRevision = review.revision_required;

  return (
    <section className="rp-panel rp-verdict">
      <div
        className={`rp-verdict-icon ${
          needsRevision ? "rp-warning" : ""
        }`}
      >
        <ShieldCheck size={30} />
      </div>

      <div>
        <h2>Reviewer Verdict</h2>

        <p>
          {review.summary || "No reviewer summary available."}
        </p>

        <span className="rp-muted">
          {needsRevision
            ? "Unresolved limitations require attention."
            : "No further revision requested."}
        </span>
      </div>
    </section>
  );
}