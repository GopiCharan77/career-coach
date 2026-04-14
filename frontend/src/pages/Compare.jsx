import { useState } from "react";
import { compareCareers, searchJobs } from "../utils/api";
import RiskMeter from "../components/RiskMeter";
import ScoreBreakdown from "../components/ScoreBreakdown";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from "recharts";

function JobPicker({ label, selected, onSelect }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const search = async (q) => {
    setQuery(q);
    if (!q.trim()) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await searchJobs(q);
      setSuggestions(res.data.slice(0, 6));
    } catch {
      setSuggestions([]);
    }
  };

  return (
    <div style={{ flex: 1 }}>
      <label
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: "#374151",
          display: "block",
          marginBottom: 6,
        }}
      >
        {label}
      </label>
      {selected ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              background: "#eff6ff",
              color: "#1d4ed8",
              borderRadius: 8,
              padding: "8px 14px",
              fontSize: 13,
              fontWeight: 600,
              flex: 1,
            }}
          >
            {selected.title}
            <div style={{ fontSize: 11, color: "#93c5fd", fontWeight: 400 }}>
              {selected.company}
            </div>
          </div>
          <button
            onClick={() => {
              onSelect(null);
              setQuery("");
            }}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#94a3b8",
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            ×
          </button>
        </div>
      ) : (
        <div style={{ position: "relative" }}>
          <input
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Search job title..."
            style={{
              width: "100%",
              padding: "9px 14px",
              borderRadius: 8,
              fontSize: 14,
              border: "1px solid #e2e8f0",
              outline: "none",
              boxSizing: "border-box",
            }}
          />
          {suggestions.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                zIndex: 10,
                border: "1px solid #e2e8f0",
                borderRadius: 8,
                background: "#fff",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                marginTop: 2,
              }}
            >
              {suggestions.map((j) => (
                <div
                  key={j.id}
                  onClick={() => {
                    onSelect(j);
                    setQuery(j.title);
                    setSuggestions([]);
                  }}
                  style={{
                    padding: "9px 14px",
                    cursor: "pointer",
                    fontSize: 13,
                    borderBottom: "1px solid #f1f5f9",
                    color: "#1e293b",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#f8fafc")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "#fff")
                  }
                >
                  <span style={{ fontWeight: 600 }}>{j.title}</span>
                  <span
                    style={{ color: "#94a3b8", marginLeft: 8, fontSize: 12 }}
                  >
                    {j.company}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Compare() {
  const [jobA, setJobA] = useState(null);
  const [jobB, setJobB] = useState(null);
  const [input, setInput] = useState("");
  const [skills, setSkills] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addSkill = () => {
    const s = input.trim().toLowerCase();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setInput("");
    }
  };

  const run = async () => {
    if (!jobA || !jobB) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await compareCareers(jobA.id, jobB.id, skills);
      setResult(res.data);
    } catch {
      setError("Backend error. Is uvicorn running on port 8000?");
    }
    setLoading(false);
  };

  const buildChartData = (a, b) => [
    {
      metric: "Match score",
      A: +(a.score * 100).toFixed(1),
      B: +(b.score * 100).toFixed(1),
    },
    {
      metric: "Salary",
      A: +(a.salary_normalized * 100).toFixed(1),
      B: +(b.salary_normalized * 100).toFixed(1),
    },
    {
      metric: "Demand",
      A: +(a.role_demand * 100).toFixed(1),
      B: +(b.role_demand * 100).toFixed(1),
    },
    {
      metric: "Stability",
      A: +((1 - a.volatility) * 100).toFixed(1),
      B: +((1 - b.volatility) * 100).toFixed(1),
    },
  ];

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 16px" }}>
      <h2
        style={{
          fontSize: 22,
          fontWeight: 700,
          color: "#1e293b",
          marginBottom: 4,
        }}
      >
        Compare Careers
      </h2>
      <p style={{ color: "#64748b", fontSize: 14, marginBottom: 24 }}>
        Pick two roles and see a side-by-side breakdown of salary, demand, risk,
        and fit — with plain-English explanations.
      </p>

      {/* job pickers */}
      <div
        style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}
      >
        <JobPicker label="Role A" selected={jobA} onSelect={setJobA} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            paddingTop: 22,
            color: "#94a3b8",
            fontWeight: 700,
            fontSize: 18,
          }}
        >
          vs
        </div>
        <JobPicker label="Role B" selected={jobB} onSelect={setJobB} />
      </div>

      {/* your skills (optional) */}
      <div style={{ marginBottom: 20 }}>
        <label
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#374151",
            display: "block",
            marginBottom: 6,
          }}
        >
          Your skills (optional — improves match score)
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addSkill()}
            placeholder="Add a skill..."
            style={{
              flex: 1,
              padding: "9px 14px",
              borderRadius: 8,
              fontSize: 14,
              border: "1px solid #e2e8f0",
              outline: "none",
            }}
          />
          <button
            onClick={addSkill}
            style={{
              padding: "9px 18px",
              background: "#4f46e5",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Add
          </button>
        </div>
        <div
          style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}
        >
          {skills.map((s) => (
            <span
              key={s}
              style={{
                background: "#eff6ff",
                color: "#1d4ed8",
                borderRadius: 20,
                padding: "4px 12px",
                fontSize: 13,
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              {s}
              <span
                onClick={() => setSkills(skills.filter((x) => x !== s))}
                style={{ cursor: "pointer", color: "#93c5fd", fontWeight: 700 }}
              >
                ×
              </span>
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={run}
        disabled={!jobA || !jobB || loading}
        style={{
          padding: "11px 30px",
          background: jobA && jobB ? "#4f46e5" : "#c7d2fe",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          fontSize: 15,
          fontWeight: 600,
          cursor: jobA && jobB ? "pointer" : "not-allowed",
          marginBottom: 28,
        }}
      >
        {loading ? "Comparing..." : "Compare Careers"}
      </button>

      {error && (
        <div
          style={{
            background: "#fee2e2",
            color: "#991b1b",
            borderRadius: 8,
            padding: "10px 14px",
            marginBottom: 16,
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      {result &&
        (() => {
          const a = result.role_a;
          const b = result.role_b;
          const cmp = result.comparison;
          const chartData = buildChartData(a, b);

          return (
            <div>
              {/* AI summary banner */}
              <div
                style={{
                  background: "#eff6ff",
                  borderLeft: "4px solid #3b82f6",
                  borderRadius: "0 10px 10px 0",
                  padding: "12px 18px",
                  marginBottom: 24,
                  fontSize: 14,
                  color: "#1d4ed8",
                  lineHeight: 1.7,
                }}
              >
                {cmp.summary}
              </div>

              {/* bar chart comparison */}
              <div
                style={{
                  background: "#fff",
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  padding: 20,
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: 14,
                    color: "#1e293b",
                    marginBottom: 14,
                  }}
                >
                  Head-to-head metrics
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={chartData} margin={{ left: 0, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="metric"
                      tick={{ fontSize: 12, fill: "#64748b" }}
                    />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                    <Tooltip formatter={(v) => `${v}%`} />
                    <Legend />
                    <Bar
                      dataKey="A"
                      name={a.title.slice(0, 20)}
                      fill="#4f46e5"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="B"
                      name={b.title.slice(0, 20)}
                      fill="#0891b2"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* side-by-side cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                  marginBottom: 24,
                }}
              >
                {[a, b].map((role, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: "#fff",
                      borderRadius: 12,
                      border: `2px solid ${idx === 0 ? "#4f46e5" : "#0891b2"}`,
                      padding: 20,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: idx === 0 ? "#4f46e5" : "#0891b2",
                        textTransform: "uppercase",
                        letterSpacing: 1,
                        marginBottom: 4,
                      }}
                    >
                      Role {idx === 0 ? "A" : "B"}
                    </div>
                    <h3
                      style={{
                        margin: "0 0 4px",
                        fontSize: 16,
                        color: "#1e293b",
                      }}
                    >
                      {role.title}
                    </h3>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#64748b",
                        marginBottom: 12,
                      }}
                    >
                      {role.company_name}
                    </div>

                    {[
                      ["Match score", `${(role.score * 100).toFixed(0)}%`],
                      [
                        "Salary index",
                        `${(role.salary_normalized * 100).toFixed(0)}%`,
                      ],
                      [
                        "Market demand",
                        `${(role.role_demand * 100).toFixed(0)}%`,
                      ],
                      [
                        "Stability",
                        `${((1 - role.volatility) * 100).toFixed(0)}%`,
                      ],
                    ].map(([k, v]) => (
                      <div
                        key={k}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          padding: "6px 0",
                          borderBottom: "1px solid #f1f5f9",
                          fontSize: 13,
                        }}
                      >
                        <span style={{ color: "#64748b" }}>{k}</span>
                        <span style={{ fontWeight: 700, color: "#1e293b" }}>
                          {v}
                        </span>
                      </div>
                    ))}

                    {role.salary_yearly && (
                      <div
                        style={{
                          marginTop: 10,
                          fontSize: 13,
                          color: "#16a34a",
                          fontWeight: 600,
                        }}
                      >
                        ~${role.salary_yearly.toLocaleString()} / yr
                      </div>
                    )}

                    {/* winner badges */}
                    <div
                      style={{
                        marginTop: 12,
                        display: "flex",
                        gap: 6,
                        flexWrap: "wrap",
                      }}
                    >
                      {cmp.salary_winner === role.title && (
                        <span
                          style={{
                            background: "#dcfce7",
                            color: "#166534",
                            fontSize: 11,
                            padding: "2px 8px",
                            borderRadius: 10,
                            fontWeight: 600,
                          }}
                        >
                          Higher pay
                        </span>
                      )}
                      {cmp.demand_winner === role.title && (
                        <span
                          style={{
                            background: "#eff6ff",
                            color: "#1d4ed8",
                            fontSize: 11,
                            padding: "2px 8px",
                            borderRadius: 10,
                            fontWeight: 600,
                          }}
                        >
                          Higher demand
                        </span>
                      )}
                      {cmp.safer_role === role.title && (
                        <span
                          style={{
                            background: "#f0fdf4",
                            color: "#166534",
                            fontSize: 11,
                            padding: "2px 8px",
                            borderRadius: 10,
                            fontWeight: 600,
                          }}
                        >
                          More stable
                        </span>
                      )}
                    </div>

                    <div style={{ marginTop: 14 }}>
                      <RiskMeter
                        level={role.risk_level}
                        score={role.risk_score}
                        explanation={role.risk_explanation}
                      />
                    </div>
                    <div style={{ marginTop: 14 }}>
                      <ScoreBreakdown breakdown={role.score_breakdown} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
    </div>
  );
}
