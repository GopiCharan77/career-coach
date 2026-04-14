import { useState } from "react";
import { getSkillGap, searchJobs, getGeminiRoadmap } from "../utils/api";
import SkillImpactBar from "../components/SkillImpactBar";

function GeminiRoadmap({ skill, role, userSkills, scoreImpact }) {
  const [roadmap, setRoadmap] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const generate = async () => {
    if (roadmap) {
      setExpanded((e) => !e);
      return;
    }
    setLoading(true);
    setExpanded(true);
    try {
      const res = await getGeminiRoadmap(skill, role, userSkills, scoreImpact);
      setRoadmap(res.data.roadmap);
    } catch {
      setRoadmap(
        "Could not generate roadmap. Check your Gemini API key in backend/.env",
      );
    }
    setLoading(false);
  };

  const renderRoadmap = (text) => {
    if (!text) return null;
    return text.split("\n").map((line, i) => {
      if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
      if (/^\d+\./.test(line.trim())) {
        return (
          <div
            key={i}
            style={{
              fontWeight: 700,
              fontSize: 13,
              color: "#1e1b4b",
              marginTop: 14,
              marginBottom: 4,
              borderBottom: "1px solid #e2e8f0",
              paddingBottom: 4,
            }}
          >
            {line.trim()}
          </div>
        );
      }
      if (line.trim().startsWith("-") || line.trim().startsWith("•")) {
        return (
          <div
            key={i}
            style={{
              display: "flex",
              gap: 8,
              marginBottom: 4,
              paddingLeft: 8,
              fontSize: 13,
              color: "#374151",
              lineHeight: 1.6,
            }}
          >
            <span style={{ color: "#4f46e5", flexShrink: 0 }}>›</span>
            <span>{line.trim().replace(/^[-•]/, "").trim()}</span>
          </div>
        );
      }
      if (line.trim().toLowerCase().startsWith("week")) {
        return (
          <div
            key={i}
            style={{
              background: "#eff6ff",
              borderRadius: 6,
              padding: "6px 10px",
              margin: "6px 0",
              fontSize: 12,
              color: "#1d4ed8",
              fontWeight: 600,
            }}
          >
            {line.trim()}
          </div>
        );
      }
      return (
        <div
          key={i}
          style={{
            fontSize: 13,
            color: "#374151",
            lineHeight: 1.7,
            marginBottom: 2,
          }}
        >
          {line.trim()}
        </div>
      );
    });
  };

  return (
    <div style={{ marginTop: 8 }}>
      <button
        onClick={generate}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: expanded
            ? "#f5f3ff"
            : "linear-gradient(135deg, #4f46e5, #7c3aed)",
          color: expanded ? "#4f46e5" : "#fff",
          border: expanded ? "1px solid #c4b5fd" : "none",
          borderRadius: 8,
          padding: "7px 14px",
          cursor: "pointer",
          fontSize: 13,
          fontWeight: 600,
          transition: "all 0.2s",
        }}
      >
        <span style={{ fontSize: 14 }}>✨</span>
        {loading
          ? "Gemini is generating your roadmap..."
          : expanded
            ? "Hide AI roadmap"
            : "Generate AI roadmap with Gemini"}
      </button>

      {expanded && (
        <div
          style={{
            marginTop: 10,
            background: "#fafafa",
            border: "1px solid #e2e8f0",
            borderRadius: 10,
            padding: 18,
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
                  border: "2px solid #4f46e5",
                  borderTopColor: "transparent",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              Gemini AI is building your personalised roadmap...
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
                  borderBottom: "1px solid #e2e8f0",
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
                  Gemini AI — Personalised Roadmap
                </span>
                <span
                  style={{
                    fontSize: 11,
                    background: "#f5f3ff",
                    color: "#7c3aed",
                    padding: "1px 8px",
                    borderRadius: 10,
                    marginLeft: "auto",
                    fontWeight: 600,
                  }}
                >
                  +{(scoreImpact * 100).toFixed(1)}% score boost
                </span>
              </div>
              {renderRoadmap(roadmap)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Job search picker ─────────────────────────────────────────────
function JobPicker({ onSelect, selected, onClear }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSug] = useState([]);

  const search = async (q) => {
    setQuery(q);
    if (!q.trim()) {
      setSug([]);
      return;
    }
    try {
      const res = await searchJobs(q);
      setSug(res.data.slice(0, 8));
    } catch {
      setSug([]);
    }
  };

  if (selected) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            background: "#eff6ff",
            color: "#1d4ed8",
            borderRadius: 8,
            padding: "10px 16px",
            fontSize: 13,
            fontWeight: 600,
            flex: 1,
          }}
        >
          {selected.title}
          <div
            style={{
              fontSize: 11,
              color: "#93c5fd",
              fontWeight: 400,
              marginTop: 2,
            }}
          >
            {selected.company}
          </div>
        </div>
        <button
          onClick={onClear}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#94a3b8",
            fontSize: 20,
            fontWeight: 700,
          }}
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <div style={{ position: "relative" }}>
      <input
        value={query}
        onChange={(e) => search(e.target.value)}
        placeholder="Search by job title, e.g. Data Scientist..."
        style={{
          width: "100%",
          padding: "11px 14px",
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
            zIndex: 50,
            border: "1px solid #e2e8f0",
            borderRadius: 8,
            background: "#fff",
            boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
            marginTop: 4,
          }}
        >
          {suggestions.map((j) => (
            <div
              key={j.id}
              onClick={() => {
                onSelect(j);
                setQuery(j.title);
                setSug([]);
              }}
              style={{
                padding: "10px 14px",
                cursor: "pointer",
                fontSize: 13,
                borderBottom: "1px solid #f1f5f9",
                color: "#1e293b",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#f8fafc")
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}
            >
              <span style={{ fontWeight: 600 }}>{j.title}</span>
              <span style={{ color: "#94a3b8", marginLeft: 8, fontSize: 12 }}>
                {j.company}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main SkillGap page ────────────────────────────────────────────
export default function SkillGap() {
  const [selectedJob, setJob] = useState(null);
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

  const analyse = async () => {
    if (!skills.length || !selectedJob) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await getSkillGap(skills, selectedJob.id);
      setResult(res.data);
    } catch {
      setError("Backend error. Make sure uvicorn is running on port 8000.");
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "28px 16px" }}>
      {/* header */}
      <div style={{ marginBottom: 28 }}>
        <h2
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "#1e293b",
            margin: "0 0 6px",
          }}
        >
          Skill Gap Analyser
        </h2>
        <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>
          Choose a target role, add your current skills, and get an AI-powered
          roadmap for every missing skill — generated by Gemini.
        </p>
      </div>

      {/* Step 1 */}
      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          border: "1px solid #e2e8f0",
          padding: 20,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 12,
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
            1
          </div>
          <span style={{ fontWeight: 600, fontSize: 14, color: "#1e293b" }}>
            Choose your target role
          </span>
        </div>
        <JobPicker
          selected={selectedJob}
          onSelect={setJob}
          onClear={() => setJob(null)}
        />
      </div>

      {/* Step 2 */}
      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          border: "1px solid #e2e8f0",
          padding: 20,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 12,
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
            2
          </div>
          <span style={{ fontWeight: 600, fontSize: 14, color: "#1e293b" }}>
            Enter your current skills
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addSkill()}
            placeholder="Type a skill and press Enter..."
            style={{
              flex: 1,
              padding: "10px 14px",
              borderRadius: 8,
              fontSize: 14,
              border: "1px solid #e2e8f0",
              outline: "none",
            }}
          />
          <button
            onClick={addSkill}
            style={{
              padding: "10px 18px",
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
          style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}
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

      {/* Analyse button */}
      <button
        onClick={analyse}
        disabled={!skills.length || !selectedJob || loading}
        style={{
          padding: "12px 32px",
          background: skills.length && selectedJob ? "#4f46e5" : "#c7d2fe",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          fontSize: 15,
          fontWeight: 700,
          cursor: skills.length && selectedJob ? "pointer" : "not-allowed",
          marginBottom: 28,
          boxShadow:
            skills.length && selectedJob
              ? "0 4px 14px rgba(79,70,229,0.35)"
              : "none",
        }}
      >
        {loading ? "Analysing gap..." : "Analyse My Skill Gap"}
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

      {/* Results */}
      {result && (
        <div>
          {/* Summary KPIs */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 14,
              marginBottom: 20,
            }}
          >
            {[
              [
                "Current match",
                `${(result.current_score * 100).toFixed(0)}%`,
                "#4f46e5",
                "#eff6ff",
              ],
              [
                "Skills matched",
                `${result.matched_skills.length} skills`,
                "#16a34a",
                "#dcfce7",
              ],
              [
                "Skills to learn",
                `${result.missing_skills.length} skills`,
                "#d97706",
                "#fef3c7",
              ],
            ].map(([label, val, color, bg]) => (
              <div
                key={label}
                style={{
                  background: bg,
                  borderRadius: 10,
                  padding: "16px 18px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 700, color }}>
                  {val}
                </div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>
                  {label}
                </div>
              </div>
            ))}
          </div>

          {/* Matched vs missing pills */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
              marginBottom: 20,
            }}
          >
            <div
              style={{
                background: "#fff",
                borderRadius: 10,
                border: "1px solid #e2e8f0",
                padding: 16,
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  fontSize: 13,
                  color: "#166534",
                  marginBottom: 10,
                }}
              >
                Skills you already have
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {result.matched_skills.length ? (
                  result.matched_skills.map((s) => (
                    <span
                      key={s}
                      style={{
                        background: "#dcfce7",
                        color: "#166534",
                        fontSize: 12,
                        padding: "3px 10px",
                        borderRadius: 12,
                        fontWeight: 500,
                      }}
                    >
                      ✓ {s}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: 13, color: "#94a3b8" }}>
                    None matched yet
                  </span>
                )}
              </div>
            </div>
            <div
              style={{
                background: "#fff",
                borderRadius: 10,
                border: "1px solid #e2e8f0",
                padding: 16,
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  fontSize: 13,
                  color: "#92400e",
                  marginBottom: 10,
                }}
              >
                Skills to learn
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {result.missing_skills.map((s) => (
                  <span
                    key={s}
                    style={{
                      background: "#fef3c7",
                      color: "#92400e",
                      fontSize: 12,
                      padding: "3px 10px",
                      borderRadius: 12,
                      fontWeight: 500,
                    }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Skill impact bars */}
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              padding: 20,
              marginBottom: 20,
            }}
          >
            <div
              style={{
                fontWeight: 700,
                fontSize: 14,
                color: "#1e293b",
                marginBottom: 14,
              }}
            >
              Skill impact — which skill helps most?
            </div>
            <SkillImpactBar impacts={result.skill_impacts} />
          </div>

          {/* Gemini AI roadmap per skill */}
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              padding: 20,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 18,
              }}
            >
              <span style={{ fontSize: 18 }}>✨</span>
              <div>
                <div
                  style={{ fontWeight: 700, fontSize: 14, color: "#1e293b" }}
                >
                  Gemini AI Roadmaps — personalised per missing skill
                </div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                  Top 2 skills highlighted. Click any skill to generate your
                  week-by-week Gemini learning plan.
                </div>
              </div>
            </div>

            {result.skill_impacts.map((item, i) => (
              <div
                key={item.skill}
                style={{
                  border: `1px solid ${i < 2 ? "#c4b5fd" : "#f1f5f9"}`,
                  borderRadius: 10,
                  padding: 16,
                  marginBottom: 14,
                  background: i < 2 ? "#faf5ff" : "#fafafa",
                  position: "relative",
                }}
              >
                {/* TOP 2 badge */}
                {i < 2 && (
                  <div
                    style={{
                      position: "absolute",
                      top: -10,
                      left: 14,
                      background: "#7c3aed",
                      color: "#fff",
                      fontSize: 10,
                      fontWeight: 700,
                      padding: "2px 10px",
                      borderRadius: 10,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    #{i + 1} priority
                  </div>
                )}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 8,
                    marginTop: i < 2 ? 6 : 0,
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: 15,
                        color: "#1e293b",
                      }}
                    >
                      {item.skill}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: "#94a3b8",
                        marginLeft: 8,
                      }}
                    >
                      market demand {(item.demand_index * 100).toFixed(0)}%
                    </span>
                  </div>
                  {item.score_impact > 0 && (
                    <span
                      style={{
                        fontWeight: 700,
                        color: "#16a34a",
                        fontSize: 15,
                      }}
                    >
                      +{(item.score_impact * 100).toFixed(1)}% score
                    </span>
                  )}
                </div>

                {/* XAI explanation */}
                <div
                  style={{
                    background: "#eff6ff",
                    borderLeft: "3px solid #3b82f6",
                    borderRadius: "0 6px 6px 0",
                    padding: "7px 12px",
                    marginBottom: 10,
                    fontSize: 12,
                    color: "#1d4ed8",
                    lineHeight: 1.5,
                  }}
                >
                  {item.explanation}
                </div>

                {/* Gemini button */}
                <GeminiRoadmap
                  skill={item.skill}
                  role={result.role}
                  userSkills={skills}
                  scoreImpact={item.score_impact}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
