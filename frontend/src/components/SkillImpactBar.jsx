export default function SkillImpactBar({ impacts }) {
  if (!impacts || !impacts.length)
    return <p style={{ fontSize: 13, color: "#94a3b8" }}>No skill gap data.</p>;

  const max = Math.max(...impacts.map((i) => i.score_impact));

  return (
    <div>
      {impacts.map((item) => (
        <div key={item.skill} style={{ marginBottom: 12 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 13,
              marginBottom: 4,
            }}
          >
            <span style={{ fontWeight: 600, color: "#1e293b" }}>
              {item.skill}
            </span>
            <span style={{ color: "#16a34a", fontWeight: 700 }}>
              +{(item.score_impact * 100).toFixed(1)}%
            </span>
          </div>
          <div
            style={{
              height: 8,
              background: "#f1f5f9",
              borderRadius: 4,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${(item.score_impact / max) * 100}%`,
                height: "100%",
                background: `hsl(${120 * (item.score_impact / max)}, 60%, 45%)`,
                borderRadius: 4,
                transition: "width 0.5s ease",
              }}
            />
          </div>
          <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>
            {item.explanation}
          </div>
        </div>
      ))}
    </div>
  );
}
