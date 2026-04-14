import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { getGeminiExpertPlan } from "../utils/api";

const RISK_COLOR = { Low: "#16a34a", Medium: "#d97706", High: "#dc2626" };
const RISK_BG = { Low: "#dcfce7", Medium: "#fef3c7", High: "#fee2e2" };

function GeminiExpertPanel({ role, userSkills }) {
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const generate = async () => {
    if (plan) {
      setOpen((o) => !o);
      return;
    }
    setLoading(true);
    setOpen(true);
    try {
      const res = await getGeminiExpertPlan(role, userSkills);
      setPlan(res.data.roadmap);
    } catch {
      setPlan("Could not generate plan. Check your Gemini API key.");
    }
    setLoading(false);
  };

  const renderPlan = (text) =>
    text.split("\n").map((line, i) => {
      if (!line.trim()) return <div key={i} style={{ height: 5 }} />;
      if (/^\d+\./.test(line.trim()))
        return (
          <div
            key={i}
            style={{
              fontWeight: 700,
              fontSize: 13,
              color: "#1e1b4b",
              marginTop: 16,
              marginBottom: 6,
              borderBottom: "2px solid #ede9fe",
              paddingBottom: 4,
            }}
          >
            {line.trim()}
          </div>
        );
      if (line.trim().startsWith("-") || line.trim().startsWith("•"))
        return (
          <div
            key={i}
            style={{
              display: "flex",
              gap: 8,
              marginBottom: 4,
              paddingLeft: 8,
              fontSize: 12,
              color: "#374151",
              lineHeight: 1.6,
            }}
          >
            <span style={{ color: "#7c3aed", flexShrink: 0 }}>›</span>
            <span>{line.replace(/^[-•]/, "").trim()}</span>
          </div>
        );
      if (/^week/i.test(line.trim()))
        return (
          <div
            key={i}
            style={{
              background: "#f5f3ff",
              borderRadius: 6,
              padding: "5px 10px",
              margin: "5px 0",
              fontSize: 12,
              color: "#6d28d9",
              fontWeight: 600,
            }}
          >
            {line.trim()}
          </div>
        );
      return (
        <div
          key={i}
          style={{ fontSize: 12, color: "#374151", lineHeight: 1.7 }}
        >
          {line.trim()}
        </div>
      );
    });

  return (
    <div style={{ marginTop: 14 }}>
      <button
        onClick={generate}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: open ? "#f5f3ff" : "#7c3aed",
          color: open ? "#7c3aed" : "#fff",
          border: open ? "1px solid #c4b5fd" : "none",
          borderRadius: 8,
          padding: "8px 16px",
          cursor: "pointer",
          fontSize: 13,
          fontWeight: 700,
          width: "100%",
          justifyContent: "center",
          transition: "all 0.2s",
        }}
      >
        <span>✨</span>
        {loading
          ? "Gemini is building your expert plan..."
          : open
            ? "Hide expert plan"
            : "Become an Expert in this role — Gemini AI plan"}
      </button>

      {open && (
        <div
          style={{
            marginTop: 10,
            background: "#fdfcff",
            border: "1px solid #ede9fe",
            borderRadius: 10,
            padding: 18,
            maxHeight: 520,
            overflowY: "auto",
          }}
        >
          {loading ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                color: "#64748b",
                fontSize: 13,
                padding: "12px 0",
              }}
            >
              <div
                style={{
                  width: 16,
                  height: 16,
                  border: "2px solid #7c3aed",
                  borderTopColor: "transparent",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              Gemini AI is creating your personalised 90-day expert plan...
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : (
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  marginBottom: 14,
                  paddingBottom: 10,
                  borderBottom: "1px solid #ede9fe",
                }}
              >
                <span style={{ fontSize: 16 }}>✨</span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#7c3aed",
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  Gemini AI — Full Expert Plan for {role}
                </span>
              </div>
              {renderPlan(plan)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function RecommendationCard({ rec, rank, userSkills = [] }) {
  const [open, setOpen] = useState(false);

  // new breakdown labels matching updated pipeline
  const chartData = [
    {
      name: "Skill overlap",
      value: +(rec.score_breakdown.skill_overlap * 100).toFixed(1),
    },
    {
      name: "Skill coverage",
      value: +(rec.score_breakdown.skill_coverage * 100).toFixed(1),
    },
    { name: "Salary", value: +(rec.score_breakdown.salary * 100).toFixed(1) },
    { name: "Demand", value: +(rec.score_breakdown.demand * 100).toFixed(1) },
  ];
  const COLORS = ["#4f46e5", "#0891b2", "#16a34a", "#d97706"];

  const coveragePct =
    rec.total_job_skills > 0
      ? Math.round((rec.matched_count / rec.total_job_skills) * 100)
      : 0;

  return (
    <div
      style={{
        border: "1px solid #e2e8f0",
        borderRadius: 14,
        padding: 22,
        marginBottom: 18,
        background: "#fff",
        boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 12,
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 11,
              color: "#94a3b8",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: 4,
            }}
          >
            #{rank} match
          </div>
          <h3
            style={{
              margin: 0,
              fontSize: 18,
              color: "#1e293b",
              fontWeight: 600,
            }}
          >
            {rec.role}
          </h3>
          <div style={{ fontSize: 13, color: "#64748b", marginTop: 3 }}>
            {rec.company}
            {rec.location && rec.location !== "Unknown"
              ? ` · ${rec.location.trim()}`
              : ""}
          </div>
          <div
            style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}
          >
            {rec.schedule_type && (
              <span
                style={{
                  fontSize: 11,
                  background: "#f1f5f9",
                  color: "#475569",
                  padding: "2px 8px",
                  borderRadius: 10,
                  fontWeight: 500,
                }}
              >
                {rec.schedule_type}
              </span>
            )}
            {rec.work_from_home && (
              <span
                style={{
                  fontSize: 11,
                  background: "#ecfeff",
                  color: "#0e7490",
                  padding: "2px 8px",
                  borderRadius: 10,
                  fontWeight: 500,
                }}
              >
                Remote
              </span>
            )}
            {/* skill overlap badge */}
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                background:
                  coveragePct >= 70
                    ? "#dcfce7"
                    : coveragePct >= 40
                      ? "#fef3c7"
                      : "#fee2e2",
                color:
                  coveragePct >= 70
                    ? "#166534"
                    : coveragePct >= 40
                      ? "#92400e"
                      : "#991b1b",
                padding: "2px 10px",
                borderRadius: 10,
              }}
            >
              {rec.matched_count}/{rec.total_job_skills} skills matched (
              {coveragePct}%)
            </span>
          </div>
          {(rec.salary_min || rec.salary_yearly) && (
            <div
              style={{
                fontSize: 13,
                color: "#16a34a",
                marginTop: 6,
                fontWeight: 600,
              }}
            >
              {rec.salary_min && rec.salary_max
                ? `$${rec.salary_min.toLocaleString()} – $${rec.salary_max.toLocaleString()} / yr`
                : rec.salary_yearly
                  ? `~$${rec.salary_yearly.toLocaleString()} / yr`
                  : ""}
            </div>
          )}
        </div>

        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div
            style={{
              fontSize: 30,
              fontWeight: 700,
              color: "#4f46e5",
              lineHeight: 1,
            }}
          >
            {(rec.score * 100).toFixed(0)}%
          </div>
          <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 6 }}>
            match score
          </div>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              padding: "4px 12px",
              borderRadius: 20,
              background: RISK_BG[rec.risk],
              color: RISK_COLOR[rec.risk],
            }}
          >
            {rec.risk} Risk
          </span>
        </div>
      </div>

      {/* ── XAI explanation ── */}
      <div
        style={{
          background: "#eff6ff",
          borderLeft: "3px solid #3b82f6",
          borderRadius: "0 8px 8px 0",
          padding: "9px 14px",
          margin: "14px 0 10px",
          fontSize: 13,
          color: "#1d4ed8",
          lineHeight: 1.6,
        }}
      >
        {rec.explanation}
      </div>

      {/* ── Risk ── */}
      <div
        style={{
          fontSize: 13,
          color: "#64748b",
          marginBottom: 12,
          lineHeight: 1.6,
        }}
      >
        {rec.risk_explanation}
      </div>

      {/* ── Skill pills ── */}
      <div
        style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}
      >
        {rec.matched_skills.map((s) => (
          <span
            key={s}
            style={{
              background: "#dcfce7",
              color: "#166534",
              fontSize: 11,
              padding: "3px 9px",
              borderRadius: 12,
              fontWeight: 500,
            }}
          >
            ✓ {s}
          </span>
        ))}
        {rec.missing_skills.slice(0, 5).map((s) => (
          <span
            key={s}
            style={{
              background: "#fef9c3",
              color: "#713f12",
              fontSize: 11,
              padding: "3px 9px",
              borderRadius: 12,
              fontWeight: 500,
            }}
          >
            + {s}
          </span>
        ))}
        {rec.missing_skills.length > 5 && (
          <span style={{ fontSize: 11, color: "#94a3b8", padding: "3px 6px" }}>
            +{rec.missing_skills.length - 5} more
          </span>
        )}
      </div>

      {/* ── Score breakdown chart ── */}
      <ResponsiveContainer width="100%" height={90}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ left: 0, right: 14, top: 0, bottom: 0 }}
        >
          <XAxis type="number" domain={[0, 60]} hide />
          <YAxis
            type="category"
            dataKey="name"
            width={88}
            tick={{ fontSize: 10, fill: "#64748b" }}
          />
          <Tooltip formatter={(v) => [`${v}%`, "contribution"]} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={11}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* ── Expand: roadmap + what-if ── */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          marginTop: 10,
          background: "none",
          border: "1px solid #e2e8f0",
          borderRadius: 8,
          padding: "7px 16px",
          cursor: "pointer",
          fontSize: 13,
          color: "#475569",
          fontWeight: 500,
        }}
      >
        {open ? "▲ Hide details" : "▼ Show roadmap & what-if simulator"}
      </button>

      {open && (
        <div style={{ marginTop: 18 }}>
          <div
            style={{
              fontWeight: 600,
              fontSize: 14,
              marginBottom: 10,
              color: "#1e293b",
            }}
          >
            Learning roadmap
          </div>
          {rec.roadmap.map((step) => (
            <div
              key={step.step}
              style={{
                display: "flex",
                gap: 12,
                marginBottom: 12,
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  background: "#4f46e5",
                  color: "#fff",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {step.step}
              </div>
              <div>
                <div
                  style={{ fontWeight: 600, fontSize: 13, color: "#1e293b" }}
                >
                  {step.skill}
                  <span
                    style={{
                      fontWeight: 400,
                      fontSize: 12,
                      color: "#94a3b8",
                      marginLeft: 8,
                    }}
                  >
                    ~{step.estimated_time}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#64748b",
                    marginTop: 2,
                    lineHeight: 1.5,
                  }}
                >
                  {step.why}
                </div>
              </div>
            </div>
          ))}

          <div
            style={{
              fontWeight: 600,
              fontSize: 14,
              margin: "16px 0 10px",
              color: "#1e293b",
            }}
          >
            What-if simulator — learn one skill, see your score jump
          </div>
          {rec.skill_impact.map((s) => (
            <div
              key={s.skill}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "#f8fafc",
                borderRadius: 8,
                padding: "9px 14px",
                marginBottom: 7,
                fontSize: 13,
                border: "1px solid #f1f5f9",
              }}
            >
              <div>
                <span style={{ fontWeight: 600, color: "#1e293b" }}>
                  {s.skill}
                </span>
                <span style={{ fontSize: 11, color: "#94a3b8", marginLeft: 8 }}>
                  demand {(s.demand_index * 100).toFixed(0)}%
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div
                  style={{
                    width: 80,
                    height: 6,
                    background: "#e2e8f0",
                    borderRadius: 4,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${Math.min(s.score_impact * 500, 100)}%`,
                      height: "100%",
                      background: "#16a34a",
                      borderRadius: 4,
                    }}
                  />
                </div>
                <span
                  style={{ fontWeight: 700, color: "#16a34a", minWidth: 50 }}
                >
                  +{(s.score_impact * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Gemini Expert Plan ── */}
      <GeminiExpertPanel role={rec.role} userSkills={userSkills} />
    </div>
  );
}
