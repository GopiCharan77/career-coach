import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PieChart,
  Pie,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";

const RISK_COLOR = { Low: "#16a34a", Medium: "#d97706", High: "#dc2626" };
const RISK_BG = { Low: "#dcfce7", Medium: "#fef3c7", High: "#fee2e2" };
const BAR_COLORS = [
  "#4f46e5",
  "#0891b2",
  "#16a34a",
  "#d97706",
  "#7c3aed",
  "#dc2626",
  "#0e7490",
  "#b45309",
  "#be185d",
  "#065f46",
];

export default function ResultsDashboard({ results, skills }) {
  if (!results || !results.length) return null;

  // ── derived data ────────────────────────────────────────────────
  const withSalary = results.filter(
    (r) => r.salary_yearly && r.salary_yearly > 0,
  );
  const avgScore = results.reduce((s, r) => s + r.score, 0) / results.length;
  const remoteCount = results.filter((r) => r.work_from_home).length;
  const lowRisk = results.filter((r) => r.risk === "Low").length;

  const salaryData = withSalary.map((r) => ({
    name: r.role.length > 18 ? r.role.slice(0, 16) + "…" : r.role,
    min: Math.round((r.salary_min || r.salary_yearly) / 1000),
    max: Math.round((r.salary_max || r.salary_yearly) / 1000),
    avg: Math.round(r.salary_yearly / 1000),
  }));

  const scoreData = results.map((r, i) => ({
    name: r.role.length > 16 ? r.role.slice(0, 14) + "…" : r.role,
    score: +(r.score * 100).toFixed(1),
    color: BAR_COLORS[i % BAR_COLORS.length],
  }));

  const riskPieData = [
    {
      name: "Low risk",
      value: results.filter((r) => r.risk === "Low").length,
      fill: "#16a34a",
    },
    {
      name: "Medium risk",
      value: results.filter((r) => r.risk === "Medium").length,
      fill: "#d97706",
    },
    {
      name: "High risk",
      value: results.filter((r) => r.risk === "High").length,
      fill: "#dc2626",
    },
  ].filter((d) => d.value > 0);

  // const stabilityData = results.map((r) => ({
  //   name: r.role.length > 16 ? r.role.slice(0, 14) + "…" : r.role,
  //   demand: +((r.score_breakdown.demand * 100) / 0.2).toFixed(1),
  //   stability: +((r.score_breakdown.stability * 100) / 0.1).toFixed(1),
  //   salary: +((r.score_breakdown.salary * 100) / 0.3).toFixed(1),
  // }));
  // Replace the stabilityData const in ResultsDashboard.jsx with:
  const stabilityData = results.map((r) => ({
    name: r.role.length > 16 ? r.role.slice(0, 14) + "…" : r.role,
    skill_overlap: +((r.score_breakdown.skill_overlap * 100) / 0.55).toFixed(1),
    coverage: +((r.score_breakdown.skill_coverage * 100) / 0.2).toFixed(1),
    salary: +((r.score_breakdown.salary * 100) / 0.15).toFixed(1),
    demand: +((r.score_breakdown.demand * 100) / 0.1).toFixed(1),
  }));

  const scatterData = results.map((r) => ({
    name: r.role,
    risk: +(r.risk_score * 100).toFixed(1),
    score: +(r.score * 100).toFixed(1),
    salary: r.salary_yearly ? Math.round(r.salary_yearly / 1000) : 50,
  }));

  const topSkillFreq = (() => {
    const freq = {};
    results.forEach((r) =>
      r.missing_skills?.forEach((s) => {
        freq[s] = (freq[s] || 0) + 1;
      }),
    );
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([skill, count]) => ({ skill, count }));
  })();

  // ── helpers ─────────────────────────────────────────────────────
  const Card = ({ title, children, span = 1 }) => (
    <div
      style={{
        background: "#fff",
        borderRadius: 14,
        border: "1px solid #e2e8f0",
        padding: 20,
        gridColumn: `span ${span}`,
      }}
    >
      <div
        style={{
          fontWeight: 700,
          fontSize: 14,
          color: "#1e293b",
          marginBottom: 16,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );

  const Stat = ({ label, value, color = "#4f46e5", bg = "#eff6ff", note }) => (
    <div
      style={{
        background: bg,
        borderRadius: 12,
        padding: "16px 18px",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 26, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>
        {label}
      </div>
      {note && (
        <div style={{ fontSize: 11, color, marginTop: 4, fontWeight: 600 }}>
          {note}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div style={{ fontSize: 13, color: "#64748b", marginBottom: 20 }}>
        Market analysis for your skills:
        {skills.map((s) => (
          <span
            key={s}
            style={{
              marginLeft: 6,
              background: "#eff6ff",
              color: "#1d4ed8",
              padding: "2px 8px",
              borderRadius: 10,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {s}
          </span>
        ))}
      </div>

      {/* ── Row 1: KPI stats ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 14,
          marginBottom: 18,
        }}
      >
        <Stat
          label="Roles analysed"
          value={results.length}
          color="#4f46e5"
          bg="#eff6ff"
        />
        <Stat
          label="Avg match score"
          value={`${(avgScore * 100).toFixed(0)}%`}
          color="#0891b2"
          bg="#ecfeff"
        />
        <Stat
          label="Low risk roles"
          value={lowRisk}
          color="#16a34a"
          bg="#dcfce7"
          note={`${results.length - lowRisk} need caution`}
        />
        <Stat
          label="Remote available"
          value={remoteCount}
          color="#7c3aed"
          bg="#f5f3ff"
          note={remoteCount ? "Work from home" : "On-site only"}
        />
      </div>

      {/* ── Row 2: Score + Risk ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "3fr 2fr",
          gap: 18,
          marginBottom: 18,
        }}
      >
        <Card title="Career match scores">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={scoreData}
              margin={{ left: 0, right: 10, top: 0, bottom: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: "#64748b" }}
                angle={-30}
                textAnchor="end"
                interval={0}
              />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} unit="%" />
              <Tooltip formatter={(v) => [`${v}%`, "Match score"]} />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {scoreData.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Risk distribution">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={riskPieData}
                cx="50%"
                cy="45%"
                outerRadius={72}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name.split(" ")[0]} ${(percent * 100).toFixed(0)}%`
                }
                labelLine={false}
                fontSize={11}
              >
                {riskPieData.map((d, i) => (
                  <Cell key={i} fill={d.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── Row 3: Salary range + Risk vs Score scatter ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 18,
          marginBottom: 18,
        }}
      >
        <Card title="Salary range by role (K USD / yr)">
          {withSalary.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={salaryData}
                margin={{ left: 0, right: 10, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 9, fill: "#64748b" }}
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis tick={{ fontSize: 10 }} unit="K" />
                <Tooltip formatter={(v) => [`$${v}K`]} />
                <Bar
                  dataKey="min"
                  name="Min salary"
                  fill="#bfdbfe"
                  radius={[0, 0, 0, 0]}
                  stackId="a"
                />
                <Bar
                  dataKey="avg"
                  name="Avg salary"
                  fill="#4f46e5"
                  radius={[4, 4, 0, 0]}
                  stackId="b"
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ color: "#94a3b8", fontSize: 13, paddingTop: 20 }}>
              No salary data available for these roles.
            </div>
          )}
        </Card>

        <Card title="Risk vs match score (bubble = salary)">
          <ResponsiveContainer width="100%" height={220}>
            <ScatterChart margin={{ left: 0, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="risk"
                name="Risk %"
                type="number"
                unit="%"
                tick={{ fontSize: 10 }}
                label={{
                  value: "Risk %",
                  position: "insideBottom",
                  offset: -2,
                  fontSize: 10,
                }}
              />
              <YAxis
                dataKey="score"
                name="Score %"
                type="number"
                unit="%"
                tick={{ fontSize: 10 }}
              />
              <ZAxis dataKey="salary" range={[40, 300]} name="Salary $K" />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={({ payload }) => {
                  if (!payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div
                      style={{
                        background: "#fff",
                        border: "1px solid #e2e8f0",
                        borderRadius: 8,
                        padding: "8px 12px",
                        fontSize: 12,
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>{d.name}</div>
                      <div>Score: {d.score}%</div>
                      <div>Risk: {d.risk}%</div>
                      <div>Salary: ~${d.salary}K</div>
                    </div>
                  );
                }}
              />
              <Scatter data={scatterData} fill="#4f46e5" fillOpacity={0.7} />
            </ScatterChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── Row 4: Stability radar + top missing skills ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 18,
          marginBottom: 18,
        }}
      >
        <Card title="Demand · stability · salary radar (top 4 roles)">
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart
              // Replace the RadarChart data={[...]} array:
              data={[
                {
                  metric: "Skill overlap",
                  ...Object.fromEntries(
                    results
                      .slice(0, 4)
                      .map((r) => [
                        r.role.slice(0, 12),
                        +(
                          (r.score_breakdown.skill_overlap * 100) /
                          0.55
                        ).toFixed(0),
                      ]),
                  ),
                },
                {
                  metric: "Coverage",
                  ...Object.fromEntries(
                    results
                      .slice(0, 4)
                      .map((r) => [
                        r.role.slice(0, 12),
                        +(
                          (r.score_breakdown.skill_coverage * 100) /
                          0.2
                        ).toFixed(0),
                      ]),
                  ),
                },
                {
                  metric: "Salary",
                  ...Object.fromEntries(
                    results
                      .slice(0, 4)
                      .map((r) => [
                        r.role.slice(0, 12),
                        +((r.score_breakdown.salary * 100) / 0.15).toFixed(0),
                      ]),
                  ),
                },
                {
                  metric: "Demand",
                  ...Object.fromEntries(
                    results
                      .slice(0, 4)
                      .map((r) => [
                        r.role.slice(0, 12),
                        +((r.score_breakdown.demand * 100) / 0.1).toFixed(0),
                      ]),
                  ),
                },
              ]}
              cx="50%"
              cy="50%"
              outerRadius={72}
            >
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis
                dataKey="metric"
                tick={{ fontSize: 11, fill: "#64748b" }}
              />
              {results.slice(0, 4).map((r, i) => (
                <Radar
                  key={r.job_id}
                  name={r.role.slice(0, 14)}
                  dataKey={r.role.slice(0, 12)}
                  stroke={BAR_COLORS[i]}
                  fill={BAR_COLORS[i]}
                  fillOpacity={0.15}
                />
              ))}
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Most common missing skills (across all results)">
          {topSkillFreq.length ? (
            <div>
              {topSkillFreq.map((item, i) => (
                <div key={item.skill} style={{ marginBottom: 10 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 13,
                      marginBottom: 3,
                    }}
                  >
                    <span style={{ fontWeight: 600, color: "#1e293b" }}>
                      {item.skill}
                    </span>
                    <span style={{ color: "#d97706", fontWeight: 700 }}>
                      {item.count}/{results.length} roles
                    </span>
                  </div>
                  <div
                    style={{
                      height: 7,
                      background: "#f1f5f9",
                      borderRadius: 4,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${(item.count / results.length) * 100}%`,
                        height: "100%",
                        background: BAR_COLORS[i % BAR_COLORS.length],
                        borderRadius: 4,
                        transition: "width 0.5s",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: "#94a3b8", fontSize: 13 }}>
              You already match all required skills!
            </div>
          )}
        </Card>
      </div>

      {/* ── Row 5: Risk detail table ── */}
      <div
        style={{
          background: "#fff",
          borderRadius: 14,
          border: "1px solid #e2e8f0",
          padding: 20,
          marginBottom: 18,
        }}
      >
        <div
          style={{
            fontWeight: 700,
            fontSize: 14,
            color: "#1e293b",
            marginBottom: 16,
          }}
        >
          Risk & stability detail — all roles
        </div>
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ borderBottom: "2px solid #f1f5f9" }}>
              {[
                "Role",
                "Risk level",
                "Risk score",
                "Demand",
                "Stability",
                "Salary/yr",
                "Remote",
                "Explanation",
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: "left",
                    padding: "8px 10px",
                    color: "#64748b",
                    fontWeight: 600,
                    fontSize: 11,
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr
                key={r.job_id}
                style={{
                  borderBottom: "1px solid #f8fafc",
                  background: i % 2 === 0 ? "#fff" : "#fafafa",
                }}
              >
                <td
                  style={{
                    padding: "9px 10px",
                    fontWeight: 600,
                    color: "#1e293b",
                  }}
                >
                  {r.role.length > 22 ? r.role.slice(0, 20) + "…" : r.role}
                </td>
                <td style={{ padding: "9px 10px" }}>
                  <span
                    style={{
                      background: RISK_BG[r.risk],
                      color: RISK_COLOR[r.risk],
                      padding: "2px 10px",
                      borderRadius: 10,
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {r.risk}
                  </span>
                </td>
                <td
                  style={{
                    padding: "9px 10px",
                    fontWeight: 600,
                    color:
                      r.risk_score < 0.3
                        ? "#16a34a"
                        : r.risk_score < 0.55
                          ? "#d97706"
                          : "#dc2626",
                  }}
                >
                  {(r.risk_score * 100).toFixed(0)}%
                </td>
                <td style={{ padding: "9px 10px", color: "#1e293b" }}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 5,
                        background: "#f1f5f9",
                        borderRadius: 3,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${r.role_demand * 100}%`,
                          height: "100%",
                          background: "#4f46e5",
                          borderRadius: 3,
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 11 }}>
                      {(r.role_demand * 100).toFixed(0)}%
                    </span>
                  </div>
                </td>
                <td style={{ padding: "9px 10px" }}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 5,
                        background: "#f1f5f9",
                        borderRadius: 3,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${(1 - r.volatility) * 100}%`,
                          height: "100%",
                          background: "#16a34a",
                          borderRadius: 3,
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 11 }}>
                      {((1 - r.volatility) * 100).toFixed(0)}%
                    </span>
                  </div>
                </td>
                <td
                  style={{
                    padding: "9px 10px",
                    color: "#16a34a",
                    fontWeight: 600,
                  }}
                >
                  {r.salary_yearly
                    ? `$${Math.round(r.salary_yearly / 1000)}K`
                    : "—"}
                </td>
                <td
                  style={{
                    padding: "9px 10px",
                    color: "#0e7490",
                    fontSize: 11,
                  }}
                >
                  {r.work_from_home ? "Yes" : "—"}
                </td>
                <td
                  style={{
                    padding: "9px 10px",
                    color: "#64748b",
                    fontSize: 11,
                    maxWidth: 200,
                    lineHeight: 1.4,
                  }}
                >
                  {r.risk_explanation}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
