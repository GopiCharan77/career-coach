import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

export default function ScoreBreakdown({ breakdown }) {
  const data = [
    {
      subject: "Skill Match",
      value: +(breakdown.skill_match * 100).toFixed(1),
    },
    { subject: "Salary", value: +(breakdown.salary * 100).toFixed(1) },
    { subject: "Demand", value: +(breakdown.demand * 100).toFixed(1) },
    { subject: "Stability", value: +(breakdown.stability * 100).toFixed(1) },
  ];

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 12,
        border: "1px solid #e2e8f0",
        padding: 16,
      }}
    >
      <div
        style={{
          fontWeight: 600,
          fontSize: 13,
          color: "#1e293b",
          marginBottom: 4,
        }}
      >
        Score breakdown
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <RadarChart data={data} cx="50%" cy="50%" outerRadius={64}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fontSize: 11, fill: "#64748b" }}
          />
          <Radar
            dataKey="value"
            stroke="#4f46e5"
            fill="#4f46e5"
            fillOpacity={0.25}
          />
          <Tooltip formatter={(v) => `${v}%`} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
