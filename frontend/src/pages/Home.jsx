import { useState } from "react";
import { getRecommendations } from "../utils/api";
import RecommendationCard from "../components/RecommendationCard";
import ResultsDashboard from "../components/ResultsDashboard";

const POPULAR = [
  "python",
  "sql",
  "excel",
  "tableau",
  "machine learning",
  "react",
  "java",
  "aws",
  "power bi",
  "r",
];

const FEATURES = [
  {
    icon: "◈",
    title: "Real Job Data",
    desc: "Sourced directly from Google job search results for accuracy.",
  },
  {
    icon: "⬡",
    title: "XAI Explanations",
    desc: "Every recommendation is fully explained — no black boxes.",
  },
  {
    icon: "◎",
    title: "Learning Roadmaps",
    desc: "Gemini AI generates a personalised skill path just for you.",
  },
  {
    icon: "⬟",
    title: "Risk Analysis",
    desc: "Stability, demand and obsolescence scored for each role.",
  },
];

const S = {
  page: {
    fontFamily: "'Sora', sans-serif",
    background:
      "linear-gradient(160deg, #0a0820 0%, #180f3d 50%, #0d1535 100%)",
    minHeight: "100vh",
    color: "#fff",
  },

  /* ── Hero ── */
  hero: {
    padding: "88px 24px 80px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    position: "relative",
    overflow: "hidden",
  },
  heroBgGlow: {
    position: "absolute",
    top: "20%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 700,
    height: 400,
    background:
      "radial-gradient(ellipse at center, rgba(124,58,237,0.22) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  heroInner: {
    position: "relative",
    zIndex: 1,
    maxWidth: 660,
    width: "100%",
  },
  eyebrow: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    background: "rgba(139, 92, 246, 0.14)",
    border: "1px solid rgba(139, 92, 246, 0.32)",
    borderRadius: 999,
    padding: "5px 16px",
    fontSize: 11.5,
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#c4b5fd",
    marginBottom: 28,
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "#7c3aed",
    boxShadow: "0 0 6px #7c3aed",
  },
  h1: {
    fontSize: "clamp(2rem, 5vw, 3.4rem)",
    fontWeight: 800,
    lineHeight: 1.12,
    margin: "0 0 20px",
    background: "linear-gradient(135deg, #ffffff 30%, #a78bfa 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    letterSpacing: "-0.02em",
  },
  sub: {
    fontSize: 16,
    color: "rgba(255,255,255,0.52)",
    lineHeight: 1.75,
    marginBottom: 48,
    maxWidth: 520,
    margin: "0 auto 48px",
  },

  /* ── Input card ── */
  card: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 20,
    padding: "32px 36px",
    width: "100%",
    maxWidth: 640,
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    textAlign: "left",
  },
  fieldLabel: {
    display: "block",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.09em",
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.35)",
    marginBottom: 10,
  },
  inputRow: {
    display: "flex",
    gap: 10,
    marginBottom: 18,
  },
  input: {
    flex: 1,
    padding: "12px 16px",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.13)",
    borderRadius: 11,
    color: "#fff",
    fontSize: 14,
    fontFamily: "'Sora', sans-serif",
    outline: "none",
    transition: "border 0.18s",
  },
  addBtn: {
    padding: "12px 20px",
    background: "rgba(124, 58, 237, 0.7)",
    border: "1px solid rgba(124, 58, 237, 0.5)",
    borderRadius: 11,
    color: "#fff",
    fontWeight: 700,
    fontSize: 14,
    fontFamily: "'Sora', sans-serif",
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "background 0.18s, transform 0.1s",
  },
  chipArea: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    minHeight: 38,
    marginBottom: 20,
  },
  chip: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    background: "rgba(139, 92, 246, 0.2)",
    border: "1px solid rgba(139, 92, 246, 0.45)",
    borderRadius: 999,
    padding: "5px 13px",
    fontSize: 13,
    fontWeight: 500,
    color: "#ddd6fe",
    textTransform: "capitalize",
  },
  chipX: {
    cursor: "pointer",
    opacity: 0.65,
    fontSize: 15,
    lineHeight: 1,
    background: "none",
    border: "none",
    color: "#ddd6fe",
    padding: 0,
    fontFamily: "inherit",
  },
  divider: {
    borderBottom: "1px solid rgba(255,255,255,0.07)",
    margin: "18px 0",
  },
  popularChips: {
    display: "flex",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 26,
  },
  popChip: {
    padding: "5px 13px",
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.14)",
    borderRadius: 999,
    color: "rgba(255,255,255,0.55)",
    fontSize: 12.5,
    cursor: "pointer",
    fontFamily: "'Sora', sans-serif",
    transition: "all 0.15s",
    textTransform: "capitalize",
  },
  popChipActive: {
    borderColor: "rgba(139,92,246,0.6)",
    color: "#c4b5fd",
    background: "rgba(139,92,246,0.12)",
  },

  /* ── Top-N + Submit row ── */
  bottomRow: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  topNGroup: {
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  topNLabel: {
    fontSize: 13,
    color: "rgba(255,255,255,0.45)",
    whiteSpace: "nowrap",
  },
  topNBtn: {
    padding: "7px 15px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    fontFamily: "'Sora', sans-serif",
    transition: "all 0.15s",
  },
  submitBtn: {
    flex: 1,
    padding: "13px 0",
    background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
    border: "none",
    borderRadius: 12,
    color: "#fff",
    fontWeight: 700,
    fontSize: 15,
    fontFamily: "'Sora', sans-serif",
    cursor: "pointer",
    letterSpacing: "0.01em",
    transition: "opacity 0.18s, transform 0.1s, box-shadow 0.18s",
  },
  submitBtnDisabled: {
    opacity: 0.3,
    cursor: "not-allowed",
    boxShadow: "none",
  },
  errorBox: {
    marginTop: 14,
    background: "rgba(239,68,68,0.12)",
    border: "1px solid rgba(239,68,68,0.3)",
    color: "#fca5a5",
    borderRadius: 10,
    padding: "10px 14px",
    fontSize: 13,
  },

  /* ── Features strip ── */
  featuresWrap: {
    padding: "72px 24px",
    display: "flex",
    justifyContent: "center",
  },
  featuresGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: 20,
    maxWidth: 900,
    width: "100%",
  },
  featureCard: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 16,
    padding: "26px 24px",
    transition: "border-color 0.2s, background 0.2s",
  },
  featureIcon: {
    fontSize: 22,
    color: "#a78bfa",
    marginBottom: 14,
    display: "block",
    fontWeight: 400,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: 700,
    color: "#f1f5f9",
    marginBottom: 6,
    letterSpacing: "-0.01em",
  },
  featureDesc: {
    fontSize: 12.5,
    color: "rgba(255,255,255,0.4)",
    lineHeight: 1.65,
  },

  /* ── Results section ── */
  resultsWrap: {
    maxWidth: 920,
    margin: "0 auto",
    padding: "40px 24px 80px",
  },
  tabRow: {
    display: "inline-flex",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 12,
    padding: 4,
    marginBottom: 32,
    gap: 4,
  },
  tabBtn: {
    padding: "9px 22px",
    borderRadius: 9,
    border: "none",
    cursor: "pointer",
    fontSize: 13.5,
    fontWeight: 500,
    fontFamily: "'Sora', sans-serif",
    transition: "all 0.15s",
    whiteSpace: "nowrap",
  },
  skillPill: {
    marginLeft: 6,
    background: "rgba(139,92,246,0.18)",
    color: "#c4b5fd",
    padding: "2px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    border: "1px solid rgba(139,92,246,0.3)",
    display: "inline-block",
  },
  loadingWrap: {
    textAlign: "center",
    padding: "70px 24px",
    color: "rgba(255,255,255,0.35)",
    fontSize: 14,
  },
};

export default function Home() {
  const [input, setInput] = useState("");
  const [skills, setSkills] = useState([]);
  const [topN, setTopN] = useState(5);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState("results");

  const add = (s) => {
    const v = s.trim().toLowerCase();
    if (v && !skills.includes(v)) setSkills((prev) => [...prev, v]);
    setInput("");
  };

  const run = async () => {
    if (!skills.length) return;
    setLoading(true);
    setError("");
    setResults(null);
    setView("results");
    try {
      const res = await getRecommendations(skills, topN);
      setResults(res.data.recommendations);
    } catch {
      setError(
        "Backend unreachable. Make sure uvicorn is running on port 8000.",
      );
    }
    setLoading(false);
  };

  const canSubmit = skills.length > 0 && !loading;

  return (
    <div style={S.page}>
      {/* ── Hero ── */}
      <div style={S.hero}>
        <div style={S.heroBgGlow} />
        <div style={S.heroInner}>
          {/* Eyebrow */}
          <div style={S.eyebrow}>
            <span style={S.eyebrowDot} />
            AI-Powered Career Intelligence
          </div>

          {/* Headline */}
          <h1 style={S.h1}>
            Discover Your
            <br />
            Ideal Career Path
          </h1>

          {/* Subheading */}
          <p style={S.sub}>
            Enter your skills and get AI-powered career recommendations with
            full explanations — powered by real Google job data.
          </p>

          {/* Card */}
          <div style={S.card}>
            {/* Skill input */}
            <label style={S.fieldLabel}>Add a skill</label>
            <div style={S.inputRow}>
              <input
                style={S.input}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && add(input)}
                placeholder="e.g. Python, SQL, Machine Learning..."
              />
              <button style={S.addBtn} onClick={() => add(input)}>
                + Add
              </button>
            </div>

            {/* Selected chips */}
            {skills.length > 0 && (
              <>
                <label style={S.fieldLabel}>Your skills</label>
                <div style={S.chipArea}>
                  {skills.map((s) => (
                    <span key={s} style={S.chip}>
                      {s}
                      <button
                        style={S.chipX}
                        onClick={() => setSkills(skills.filter((x) => x !== s))}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </>
            )}

            <div style={S.divider} />

            {/* Popular */}
            <label style={S.fieldLabel}>Quick add popular skills</label>
            <div style={S.popularChips}>
              {POPULAR.map((p) => (
                <button
                  key={p}
                  style={{
                    ...S.popChip,
                    ...(skills.includes(p) ? S.popChipActive : {}),
                  }}
                  onClick={() => add(p)}
                >
                  {skills.includes(p) ? "✓ " : "+ "}
                  {p}
                </button>
              ))}
            </div>

            {/* Top-N + Submit */}
            <div style={S.bottomRow}>
              <div style={S.topNGroup}>
                <span style={S.topNLabel}>Show top</span>
                {[3, 5, 10].map((n) => (
                  <button
                    key={n}
                    onClick={() => setTopN(n)}
                    style={{
                      ...S.topNBtn,
                      background:
                        topN === n
                          ? "rgba(124,58,237,0.55)"
                          : "rgba(255,255,255,0.06)",
                      border: `1px solid ${
                        topN === n
                          ? "rgba(124,58,237,0.7)"
                          : "rgba(255,255,255,0.12)"
                      }`,
                      color: topN === n ? "#e9d5ff" : "rgba(255,255,255,0.45)",
                      fontWeight: topN === n ? 700 : 400,
                    }}
                  >
                    {n}
                  </button>
                ))}
                <span style={S.topNLabel}>results</span>
              </div>

              <button
                onClick={run}
                disabled={!canSubmit}
                style={{
                  ...S.submitBtn,
                  ...(canSubmit
                    ? { boxShadow: "0 6px 24px rgba(124,58,237,0.35)" }
                    : S.submitBtnDisabled),
                }}
              >
                {loading ? "Analysing…" : "Find My Careers →"}
              </button>
            </div>

            {error && <div style={S.errorBox}>{error}</div>}
          </div>
        </div>
      </div>

      {/* ── Loading ── */}
      {loading && (
        <div style={S.loadingWrap}>
          <div style={{ fontSize: 30, marginBottom: 14, opacity: 0.5 }}>⚙</div>
          Calculating career scores from job data…
        </div>
      )}

      {/* ── Results ── */}
      {results && (
        <div style={S.resultsWrap}>
          {/* Tab switcher */}
          <div style={S.tabRow}>
            {[
              ["results", "📋 Results"],
              ["dashboard", "📊 Dashboard"],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setView(key)}
                style={{
                  ...S.tabBtn,
                  background:
                    view === key
                      ? "linear-gradient(135deg, #7c3aed, #4f46e5)"
                      : "transparent",
                  color: view === key ? "#fff" : "rgba(255,255,255,0.45)",
                  fontWeight: view === key ? 700 : 400,
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {view === "results" && (
            <div>
              <div
                style={{
                  fontSize: 13,
                  color: "rgba(255,255,255,0.35)",
                  marginBottom: 20,
                }}
              >
                Top {results.length} career matches for:
                {skills.map((s) => (
                  <span key={s} style={S.skillPill}>
                    {s}
                  </span>
                ))}
              </div>
              {results.map((rec, i) => (
                <RecommendationCard
                  key={`${rec.job_id}-${i}`}
                  rec={rec}
                  rank={i + 1}
                  userSkills={skills}
                />
              ))}
            </div>
          )}

          {view === "dashboard" && (
            <ResultsDashboard results={results} skills={skills} />
          )}
        </div>
      )}

      {/* ── Features strip ── */}
      {!results && !loading && (
        <div style={S.featuresWrap}>
          <div style={S.featuresGrid}>
            {FEATURES.map(({ icon, title, desc }) => (
              <div key={title} style={S.featureCard}>
                <span style={S.featureIcon}>{icon}</span>
                <div style={S.featureTitle}>{title}</div>
                <div style={S.featureDesc}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
