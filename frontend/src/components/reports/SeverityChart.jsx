const levels = [
  { name: "critical", color: "#ec4899" },
  { name: "high", color: "#ef4444" },
  { name: "medium", color: "#f59e0b" },
  { name: "low", color: "#8b5cf6" },
];

export default function SeverityChart({ findings }) {
  const total = findings.length;

  const counts = levels.map((level) => ({
    ...level,
    count: findings.filter(
      (finding) => finding.severity === level.name
    ).length,
  }));

  let position = 0;

  const segments = counts
    .filter((level) => level.count > 0)
    .map((level) => {
      const start = position;

      position += (level.count / total) * 100;

      return `${level.color} ${start}% ${position}%`;
    });

  if (position < 100 && total > 0) {
    segments.push(`#64748b ${position}% 100%`);
  }

  const background = total
    ? `conic-gradient(${segments.join(",")})`
    : "var(--rp-border)";

  return (
    <section className="rp-panel">
      <h2>Findings by Severity</h2>

      <div className="rp-severity-content">
        <div className="rp-legend">
          {counts.map((level) => (
            <div key={level.name}>
              <span
                className="rp-dot"
                style={{ background: level.color }}
              />

              <span>{level.name}</span>

              <strong>{level.count}</strong>
            </div>
          ))}
        </div>

        <div
          className="rp-donut"
          style={{ background }}
          role="img"
          aria-label={counts
            .map((level) => `${level.name}: ${level.count}`)
            .join(", ")}
        >
          <div className="rp-donut-inner">
            <strong>{total}</strong>
            <span>Findings</span>
          </div>
        </div>
      </div>
    </section>
  );
}