import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getRecommendations } from "../utils/api";
import RecommendationCard from "../components/RecommendationCard";

export default function Recommendations() {
  const location = useLocation();
  const [input, setInput] = useState("");
  const [skills, setSkills] = useState(location.state?.skills || []);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [topN, setTopN] = useState(5);

  // auto-run if arrived from Home with skills
  useEffect(() => {
    if (location.state?.skills?.length) run(location.state.skills);
  }, []); // eslint-disable-line

  const addSkill = () => {
    const s = input.trim().toLowerCase();
    if (s && !skills.includes(s)) {
      setSkills((prev) => [...prev, s]);
      setInput("");
    }
  };

  const run = async (skillList = skills) => {
    if (!skillList.length) return;
    setLoading(true);
    setError("");
    setResults(null);
    try {
      const res = await getRecommendations(skillList, topN);
      setResults(res.data.recommendations);
    } catch {
      setError(
        "Backend unreachable. Make sure uvicorn is running on port 8000.",
      );
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: "28px 16px" }}>
      <h2
        style={{
          fontSize: 22,
          fontWeight: 700,
          color: "#1e293b",
          marginBottom: 4,
        }}
      >
        Career Recommendations
      </h2>
      <p style={{ color: "#64748b", fontSize: 14, marginBottom: 24 }}>
        Based on your skills, we rank real jobs from Google data and explain
        every recommendation.
      </p>

      {/* skill input row */}
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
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
        <select
          value={topN}
          onChange={(e) => setTopN(+e.target.value)}
          style={{
            padding: "9px 12px",
            borderRadius: 8,
            border: "1px solid #e2e8f0",
            fontSize: 13,
            color: "#475569",
            cursor: "pointer",
          }}
        >
          {[3, 5, 10].map((n) => (
            <option key={n} value={n}>
              Top {n}
            </option>
          ))}
        </select>
      </div>

      {/* skill pills */}
      <div
        style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}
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

      <button
        onClick={() => run()}
        disabled={!skills.length || loading}
        style={{
          padding: "10px 28px",
          background: skills.length ? "#4f46e5" : "#c7d2fe",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          fontSize: 15,
          fontWeight: 600,
          cursor: skills.length ? "pointer" : "not-allowed",
          marginBottom: 28,
        }}
      >
        {loading ? "Analysing..." : "Get Recommendations"}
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

      {loading && (
        <div
          style={{
            textAlign: "center",
            padding: 40,
            color: "#64748b",
            fontSize: 14,
          }}
        >
          Calculating career scores...
        </div>
      )}

      {results && (
        <div>
          <div style={{ fontSize: 13, color: "#64748b", marginBottom: 16 }}>
            Showing top {results.length} results for skills: {skills.join(", ")}
          </div>
          {results.map((rec, i) => (
            <RecommendationCard
              key={`${rec.job_id}-${i}`}
              rec={rec}
              rank={i + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
