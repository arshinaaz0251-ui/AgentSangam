import {
  Layers,
  CheckCircle,
  Activity,
  AlertTriangle,
} from "lucide-react";

import { motion, useReducedMotion } from "motion/react";

export default function StatsCards({
  stats = {},
  trends = {},
}) {
  const reduceMotion = useReducedMotion();

  const cards = [
    {
      id: "total",
      title: "Total Analyses",
      value: stats.total ?? 0,
      icon: Layers,
      color: "#A78BFA",
      rgb: "139, 92, 246",
    },
    {
      id: "completed",
      title: "Completed",
      value: stats.completed ?? 0,
      icon: CheckCircle,
      color: "#34D399",
      rgb: "16, 185, 129",
    },
    {
      id: "inProgress",
      title: "In Progress",
      value: stats.inProgress ?? 0,
      icon: Activity,
      color: "#38BDF8",
      rgb: "14, 165, 233",
    },
    {
      id: "issues",
      title: "Issues Found",
      value: stats.issues ?? 0,
      icon: AlertTriangle,
      color: "#F472B6",
      rgb: "236, 72, 153",
    },
  ];

  return (
    <section
      className="as-stats-grid"
      aria-label="Analysis statistics"
    >
      {cards.map((card, index) => {
        const Icon = card.icon;

        const values = trends[card.id] ?? [];
        const hasTrend = values.length > 1;

        const max = Math.max(1, ...values);

        const points = hasTrend
          ? values
              .map((value, i) => {
                const x =
                  (i / (values.length - 1)) * 100;

                const y = 42 - (value / max) * 36;

                return `${x},${y}`;
              })
              .join(" ")
          : "";

        return (
          <motion.article
            key={card.id}
            className={`as-stat-card as-stat-${card.id}`}
            style={{
              "--stat-color": card.color,
              "--stat-rgb": card.rgb,
            }}
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 20 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.4,
              delay: reduceMotion ? 0 : index * 0.1,
            }}
            whileHover={
              reduceMotion ? {} : { y: -5 }
            }
          >
            <div className="as-stat-top">
              <span className="as-stat-label">
                {card.title}
              </span>

              <div className="as-stat-icon">
                <Icon size={19} />
              </div>
            </div>

            <div className="as-stat-bottom">
              <div className="as-stat-information">
                <h2 className="as-stat-value">
                  {card.value}
                </h2>

                <span className="as-stat-caption">
                  {hasTrend
                    ? "Analysis activity"
                    : "No trend data yet"}
                </span>
              </div>

              <div className="as-stat-chart">
                {hasTrend ? (
                  <svg
                    viewBox="0 0 100 48"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id={`gradient-${card.id}`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor={card.color}
                          stopOpacity="0.35"
                        />

                        <stop
                          offset="100%"
                          stopColor={card.color}
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                    <polygon
                      points={`0,48 ${points} 100,48`}
                      fill={`url(#gradient-${card.id})`}
                    />

                    <motion.polyline
                      points={points}
                      fill="none"
                      stroke={card.color}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={
                        reduceMotion
                          ? false
                          : { pathLength: 0 }
                      }
                      animate={{ pathLength: 1 }}
                      transition={{
                        duration: reduceMotion ? 0 : 1.2,
                      }}
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 100 48"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 38 H100"
                      fill="none"
                      stroke={card.color}
                      strokeWidth="2"
                      strokeDasharray="4 5"
                      opacity="0.4"
                    />
                  </svg>
                )}
              </div>
            </div>
          </motion.article>
        );
      })}
    </section>
  );
}