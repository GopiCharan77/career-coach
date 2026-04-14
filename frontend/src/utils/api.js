import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:8000/api" });

export const getRecommendations = (skills, topN = 5) =>
  API.post("/recommend", { user_skills: skills, top_n: topN });

export const getSkillGap = (skills, jobId) =>
  API.post("/skill-gap", { user_skills: skills, job_id: jobId });

export const compareCareers = (idA, idB, skills) =>
  API.post("/career-compare", {
    job_id_a: idA,
    job_id_b: idB,
    user_skills: skills,
  });

export const searchJobs = (q) =>
  API.get(`/jobs/search?q=${encodeURIComponent(q)}`);

// skill gap roadmap for a single missing skill
export const getGeminiRoadmap = (skill, role, userSkills, scoreImpact) =>
  API.post("/gemini-roadmap", {
    skill,
    role,
    user_skills: userSkills,
    score_impact: scoreImpact,
    context: "skill_gap",
  });

// full expert plan for an entire role
export const getGeminiExpertPlan = (role, userSkills) =>
  API.post("/gemini-roadmap", {
    skill: "",
    role,
    user_skills: userSkills,
    score_impact: 0,
    context: "expert",
  });
