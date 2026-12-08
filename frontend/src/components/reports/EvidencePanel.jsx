import { useState } from "react";
import {
  Code2,
  Copy,
  CheckCircle,
} from "lucide-react";

export default function EvidencePanel({ findings }) {
  const [copied, setCopied] = useState(null);

  async function copyEvidence(text, index) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
    } catch {
      setCopied("error");
    }
  }

  return (
    <section className="rp-panel">
      <h2>Source Evidence</h2>

      <p>
        Source excerpts associated with reviewer-accepted
        findings.
      </p>

      {copied === "error" && (
        <p role="alert">
          Clipboard unavailable. Select and copy the text
          manually.
        </p>
      )}

      {findings.length === 0 && (
        <div className="rp-empty">
          No accepted finding evidence available.
        </div>
      )}

      {findings.map((finding, index) => {
        const evidence =
          finding.verified_evidence ||
          finding.evidence ||
          "";

        return (
          <article
            className="rp-evidence"
            key={finding.finding_id || index}
          >
            <div className="rp-section-heading">
              <h3>{finding.title}</h3>

              <button
                className="rp-icon-btn"
                disabled={!evidence}
                onClick={() =>
                  copyEvidence(evidence, index)
                }
                aria-label="Copy evidence"
              >
                {copied === index ? (
                  <CheckCircle size={17} />
                ) : (
                  <Copy size={17} />
                )}
              </button>
            </div>

            <div className="rp-file">
              <Code2 size={17} />

              {finding.file_path}

              <span>
                Lines {finding.start_line}–
                {finding.end_line}
              </span>
            </div>

            <pre>
              <code>
                {evidence || "Evidence unavailable."}
              </code>
            </pre>
          </article>
        );
      })}
    </section>
  );
}