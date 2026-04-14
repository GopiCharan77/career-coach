export default function RiskMeter({ level, score, explanation }) {
  const pct = Math.round(score * 100);
  const color =
    level === "Low" ? "#16a34a" : level === "Medium" ? "#d97706" : "#dc2626";
  const bg =
    level === "Low" ? "#dcfce7" : level === "Medium" ? "#fef3c7" : "#fee2e2";
  const fill = Math.round(pct * 2); // bar width out of 200px

  return (
    <div
      style={{
        background: bg,
        border: `1px solid ${color}33`,
        borderRadius: 10,
        padding: "14px 18px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 14, color }}>
          {level} Risk
        </span>
        <span style={{ fontWeight: 700, fontSize: 18, color }}>{pct}%</span>
      </div>
      {/* gauge bar */}
      <div
        style={{
          height: 8,
          background: "#e2e8f0",
          borderRadius: 4,
          overflow: "hidden",
          marginBottom: 10,
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: color,
            borderRadius: 4,
            transition: "width 0.6s ease",
          }}
        />
      </div>
      <p style={{ margin: 0, fontSize: 12, color, lineHeight: 1.5 }}>
        {explanation}
      </p>
      {/* low / med / high labels */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10,
          color: "#94a3b8",
          marginTop: 6,
        }}
      >
        <span>Low</span>
        <span>Medium</span>
        <span>High</span>
      </div>
    </div>
  );
}
