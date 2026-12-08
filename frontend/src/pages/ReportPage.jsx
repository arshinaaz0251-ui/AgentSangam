import { useState } from "react";
import {
  Link,
  useParams,
  useSearchParams,
} from "react-router-dom";

import {
  LayoutDashboard,
  FileSearch,
  Code2,
  Lightbulb,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import useAnalysis from "../hooks/useAnalysis";

import ReportHeader from "../components/reports/ReportHeader";
import ReportOverview from "../components/reports/ReportOverview";
import FindingsPanel from "../components/reports/FindingsPanel";
import EvidencePanel from "../components/reports/EvidencePanel";
import RecommendationsPanel from "../components/reports/RecommendationsPanel";

import "../styles/report.css";

function normalizeFindings(report) {
  const review = report.review || {};

  const originalFindings = [
    ...(report.code_analysis?.report?.findings || []).map(
      (finding, index) => ({
        ...finding,
        finding_id: `CA-${index + 1}`,
        agent: "Code Analyst Agent",
      })
    ),

    ...(report.security_analysis?.report?.findings || []).map(
      (finding, index) => ({
        ...finding,
        finding_id: `SA-${index + 1}`,
        agent: "Security Agent",
      })
    ),
  ];

  const accepted =
    review.accepted_findings ||
    review.accepted ||
    review.decisions?.filter(
      (item) => item.decision === "accepted"
    ) ||
    [];

  if (!Array.isArray(accepted)) return [];

  return accepted
    .map((item) => {
      const id =
        typeof item === "string"
          ? item
          : item.finding_id ||
            item.finding?.finding_id ||
            item.id;

      const original =
        originalFindings.find(
          (finding) => finding.finding_id === id
        ) || {};

      const entry =
        typeof item === "object" && item !== null
          ? item
          : {};

      const finding = {
        ...original,
        ...entry,
        ...(entry.finding || {}),
      };

      return {
        ...finding,
        finding_id: id || finding.finding_id,
        severity:
          entry.revised_severity || finding.severity,
      };
    })
    .filter((finding) => finding.title);
}

const tabs = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "findings",
    label: "Findings",
    icon: FileSearch,
  },
  {
    id: "evidence",
    label: "Evidence",
    icon: Code2,
  },
  {
    id: "recommendations",
    label: "Recommendations",
    icon: Lightbulb,
  },
];

export default function ReportPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const analysisId =
    id || searchParams.get("analysisId");

  if (!analysisId) {
    return (
      <main className="rp-page">
        <div className="rp-loading">
          <FileSearch size={40} />
          <h2>No report selected</h2>

          <Link
            to="/dashboard"
            className="rp-primary"
          >
            Return to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <ReportContent
      key={analysisId}
      id={analysisId}
    />
  );
}

function ReportContent({ id }) {
  const { job, error } = useAnalysis(id);

  const [activeTab, setActiveTab] =
    useState("overview");

  const report = job?.report;

  if (!report) {
    const unavailable =
      error ||
      job?.status === "failed" ||
      job?.status === "cancelled";

    return (
      <main className="rp-page">
        <div className="rp-loading">
          {unavailable ? (
            <AlertCircle size={40} />
          ) : (
            <LoaderCircle
              size={40}
              className="rp-spinner"
            />
          )}

          <h2>
            {unavailable
              ? "Report unavailable"
              : "Retrieving Analysis Report"}
          </h2>

          <p>
            {error ||
              job?.error ||
              (unavailable
                ? "This analysis did not produce a report."
                : "Waiting for the final backend results.")}
          </p>

          <Link
            to={`/analysis/${id}/live`}
            className="rp-secondary"
          >
            Return to Mission Control
          </Link>
        </div>
      </main>
    );
  }

  const findings = normalizeFindings(report);

  return (
    <main className="rp-page">
      <div className="rp-container">
        <ReportHeader
          job={job}
          report={report}
          id={id}
        />

        <nav
          className="rp-tabs"
          aria-label="Report sections"
        >
          {tabs.map(({ id: tabId, label, icon: Icon }) => (
            <button
              key={tabId}
              className={
                activeTab === tabId ? "rp-tab-active" : ""
              }
              onClick={() => setActiveTab(tabId)}
              aria-pressed={activeTab === tabId}
            >
              <Icon size={18} />

              {label}

              {tabId === "findings" &&
                ` (${findings.length})`}
            </button>
          ))}
        </nav>

        <div className="rp-tab-content" key={activeTab}>
          {activeTab === "overview" && (
            <ReportOverview
              report={report}
              findings={findings}
            />
          )}

          {activeTab === "findings" && (
            <FindingsPanel findings={findings} />
          )}

          {activeTab === "evidence" && (
            <EvidencePanel findings={findings} />
          )}

          {activeTab === "recommendations" && (
            <RecommendationsPanel findings={findings} />
          )}
        </div>

        <footer className="rp-footer">
          AgentSangam · Multiple Minds. One Mission.
        </footer>
      </div>
    </main>
  );
}