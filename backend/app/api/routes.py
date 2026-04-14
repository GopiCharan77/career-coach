import os
import google.generativeai as genai
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..db.database import get_db
from ..db.models import Job
from ..ml.pipeline import (
    get_all_jobs,
    build_skill_stats,
    career_score,
    greedy_skill_optimizer,
    build_skill_roadmap,
    build_explanation,
    risk_analysis,
    normalise_skill_set,
)
from ..schemas.career import RecommendRequest, SkillGapRequest, CompareRequest

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY", ""))
_gemini = genai.GenerativeModel("models/gemini-2.5-flash")

router = APIRouter()


# ── /recommend ────────────────────────────────────────────────────

@router.post("/recommend")
def recommend(req: RecommendRequest, db: Session = Depends(get_db)):
    """
    Return the top-n best-matching job roles for the given user skills.

    Response shape (per role):
    {
        "role":             str,
        "job_id":           int,
        "company":          str,
        "location":         str,
        "schedule_type":    str,
        "work_from_home":   bool,
        "score":            float,
        "matched_count":    int,
        "total_job_skills": int,
        "matched_skills":   list[str],
        "missing_skills":   list[str],
        "explanation":      str,
        "skill_impact":     list[dict],
        "roadmap":          list[dict],
        "score_breakdown":  dict,
        "risk":             str,
        "risk_score":       float,
        "risk_explanation": str,
        "salary_yearly":    float | None,
        "salary_min":       float | None,
        "salary_max":       float | None,
        "role_demand":      float,
        "volatility":       float,
    }
    """
    all_jobs    = get_all_jobs(db)
    skill_stats = build_skill_stats(all_jobs)
    user_skills = normalise_skill_set(req.user_skills)

    results = []

    for job in all_jobs:
        sc   = career_score(user_skills, job)
        risk = risk_analysis(job)

        # Skip roles where the user matches zero skills
        # (unless the job itself has no skill requirements)
        job_has_skills = bool(job.get("skills"))
        if job_has_skills and sc["matched_count"] == 0:
            continue

        impacts     = greedy_skill_optimizer(user_skills, job, skill_stats)
        roadmap     = build_skill_roadmap(impacts, top_n=3)
        explanation = build_explanation(job["title"], sc, job)

        results.append({
            "role":             job["title"],
            "job_id":           job["id"],
            "company":          job["company_name"],
            "location":         job["location"],
            "schedule_type":    job["schedule_type"],
            "work_from_home":   job["work_from_home"],
            "score":            sc["score"],
            "matched_count":    sc["matched_count"],
            "total_job_skills": sc["total_job_skills"],
            "matched_skills":   sc["matched"],
            "missing_skills":   sc["missing"],
            "explanation":      explanation,
            "skill_impact":     impacts[:4],
            "roadmap":          roadmap,
            "score_breakdown":  sc["weights"],
            "risk":             risk["risk_level"],
            "risk_score":       risk["risk_score"],
            "risk_explanation": risk["risk_explanation"],
            "salary_yearly":    job.get("salary_yearly"),
            "salary_min":       job.get("salary_min"),
            "salary_max":       job.get("salary_max"),
            "role_demand":      job["role_demand"],
            "volatility":       job["volatility"],
        })

    # Primary sort: score desc  |  Tiebreaker: matched_count desc
    top_results = sorted(
        results,
        key=lambda x: (x["score"], x["matched_count"]),
        reverse=True,
    )[: req.top_n]

    return {
        "user_skills":     sorted(user_skills),
        "recommendations": top_results,
    }


# ── /skill-gap ────────────────────────────────────────────────────

@router.post("/skill-gap")
def skill_gap(req: SkillGapRequest, db: Session = Depends(get_db)):
    """
    Full skill-gap analysis for a specific job.

    Response:
    {
        "job_id":            int,
        "role":              str,
        "company":           str,
        "current_score":     float,
        "score_breakdown":   dict,
        "matched_skills":    list[str],
        "missing_skills":    list[str],
        "skill_impacts":     list[dict],   # all missing, sorted by impact
        "top_skill_impacts": list[dict],   # top 2 highlighted
        "roadmap":           list[dict],
        "explanation":       str,
        "role_demand":       float,
        "volatility":        float,
    }
    """
    job_row = db.query(Job).filter(Job.id == req.job_id).first()
    if not job_row:
        raise HTTPException(status_code=404, detail="Job not found")

    all_jobs    = get_all_jobs(db)
    skill_stats = build_skill_stats(all_jobs)
    user_skills = normalise_skill_set(req.user_skills)

    # Retrieve the normalised job dict (consistent structure)
    job = next((j for j in all_jobs if j["id"] == req.job_id), None)
    if not job:
        raise HTTPException(status_code=404, detail="Job data unavailable")

    sc      = career_score(user_skills, job)
    impacts = greedy_skill_optimizer(user_skills, job, skill_stats)

    # Guarantee at least 2 items in the impact list.
    # If the user already matches everything, surface high-demand
    # market skills as "competitive upskilling" suggestions.
    if len(impacts) < 2:
        already_suggested = {i["skill"] for i in impacts} | user_skills
        competitive = [
            {
                "skill":        skill,
                "score_impact": 0.0,
                "demand_index": round(stat["demand_index"], 4),
                "explanation": (
                    f"Learning '{skill}' keeps you competitive in this market "
                    f"(demand: {round(stat['demand_index'] * 100)}%)."
                ),
            }
            for skill, stat in sorted(
                skill_stats.items(),
                key=lambda kv: kv[1]["demand_index"],
                reverse=True,
            )
            if skill not in already_suggested
        ]
        shortfall = max(0, 2 - len(impacts))
        impacts   = impacts + competitive[:shortfall]

    roadmap     = build_skill_roadmap(impacts, top_n=3)
    explanation = build_explanation(job["title"], sc, job)

    return {
        "job_id":            req.job_id,
        "role":              job["title"],
        "company":           job["company_name"],
        "current_score":     sc["score"],
        "score_breakdown":   sc["weights"],
        "matched_skills":    sc["matched"],
        "missing_skills":    sc["missing"],
        "skill_impacts":     impacts,
        "top_skill_impacts": impacts[:2],
        "roadmap":           roadmap,
        "explanation":       explanation,
        "role_demand":       job["role_demand"],
        "volatility":        job["volatility"],
    }


# ── /career-compare ───────────────────────────────────────────────

@router.post("/career-compare")
def compare(req: CompareRequest, db: Session = Depends(get_db)):
    """
    Side-by-side comparison of two job roles for a given user.
    """
    all_jobs = get_all_jobs(db)
    job_map  = {j["id"]: j for j in all_jobs}

    job_a = job_map.get(req.job_id_a)
    job_b = job_map.get(req.job_id_b)

    if not job_a or not job_b:
        raise HTTPException(
            status_code=404,
            detail="One or both job IDs not found",
        )

    user_skills = normalise_skill_set(req.user_skills)

    def enrich(job: dict) -> dict:
        sc   = career_score(user_skills, job)
        risk = risk_analysis(job)
        return {
            **job,
            "score":            sc["score"],
            "matched_count":    sc["matched_count"],
            "matched_skills":   sc["matched"],
            "missing_skills":   sc["missing"],
            "score_breakdown":  sc["weights"],
            "risk_score":       risk["risk_score"],
            "risk_level":       risk["risk_level"],
            "risk_explanation": risk["risk_explanation"],
            "explanation":      build_explanation(job["title"], sc, job),
        }

    a_full = enrich(job_a)
    b_full = enrich(job_b)

    # Determine the better pick with a brief rationale
    if a_full["score"] > b_full["score"]:
        recommendation = (
            f"'{job_a['title']}' is the better fit based on your current skills "
            f"(score {a_full['score']:.2f} vs {b_full['score']:.2f})."
        )
    elif b_full["score"] > a_full["score"]:
        recommendation = (
            f"'{job_b['title']}' is the better fit based on your current skills "
            f"(score {b_full['score']:.2f} vs {a_full['score']:.2f})."
        )
    else:
        recommendation = (
            "Both roles are equally matched to your current skill set. "
            "Consider salary, location, or growth potential to decide."
        )

    return {
        "role_a":         a_full,
        "role_b":         b_full,
        "recommendation": recommendation,
    }


# ── /jobs/search ──────────────────────────────────────────────────

@router.get("/jobs/search")
def search_jobs(
    q: str = Query(default="", description="Partial job title to search"),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """Case-insensitive job title search."""
    jobs = (
        db.query(Job)
        .filter(Job.title.ilike(f"%{q}%"))
        .limit(limit)
        .all()
    )
    return [
        {"id": j.id, "title": j.title, "company": j.company_name}
        for j in jobs
    ]


# ── /gemini-roadmap ───────────────────────────────────────────────

@router.post("/gemini-roadmap")
def gemini_roadmap(payload: dict):
    """
    Generate a Gemini-powered, personalised learning roadmap.

    payload keys:
        skill        : str  — specific skill to learn (skill_gap context)
        role         : str  — target job title
        user_skills  : list[str]
        score_impact : float
        context      : "skill_gap" | "expert"
    """
    skill        = payload.get("skill", "").strip()
    role         = payload.get("role", "").strip()
    user_skills  = payload.get("user_skills", [])
    score_impact = float(payload.get("score_impact", 0))
    context      = payload.get("context", "skill_gap")

    skills_str = ", ".join(user_skills) if user_skills else "none listed"

    if context == "expert":
        prompt = f"""
You are an expert career coach and senior hiring manager.

A user wants to become a COMPLETE EXPERT and get hired as a "{role}".
Their current skills: {skills_str}.

Create a comprehensive "Become an Expert" career plan with these exact sections:

1. ROLE OVERVIEW
   - What does a "{role}" actually do day-to-day?
   - Key responsibilities in 3 bullet points
   - Average salary range and career growth

2. COMPLETE SKILL ROADMAP (all skills needed)
   - Foundation skills (first 1-2 months)
   - Intermediate skills (months 3-4)
   - Advanced skills (months 5-6+)
   - For each skill: what to learn and why

3. WEEK-BY-WEEK 90-DAY PLAN
   - Week 1-2: Getting started
   - Week 3-6: Building core skills
   - Week 7-10: Projects and practice
   - Week 11-12: Portfolio and job applications

4. PORTFOLIO PROJECTS (3 specific projects)
   - Project name, what to build, technologies used
   - Why this impresses hiring managers

5. JOB SEARCH STRATEGY
   - Best job boards for this role
   - How to tailor your resume
   - 3 interview topics to prepare for

6. FREE LEARNING RESOURCES
   - Best free courses/tutorials for each key skill

Keep it practical, specific, and motivating. Use simple clear language.
""".strip()

    else:
        prompt = f"""
You are a professional career coach.

A user wants to learn "{skill}" to become a "{role}".
Their current skills: {skills_str}.
Learning this skill improves their job match score by {round(score_impact * 100, 1)}%.

Give a detailed learning roadmap ONLY for "{skill}" with these exact sections:

1. WHY THIS SKILL MATTERS FOR "{role.upper()}"
   - 2-3 sentences on real-world use in this role
   - What tasks it helps with

2. WHAT YOU ALREADY KNOW THAT HELPS
   - From their skills ({skills_str}), what transfers over?

3. WEEK-BY-WEEK LEARNING PLAN
   - Week 1: Foundations (specific topics to cover)
   - Week 2-3: Core concepts with hands-on examples
   - Week 4+: Advanced usage and real projects

4. BEST FREE RESOURCES (specific names)
   - 2-3 YouTube channels, docs, or free courses

5. PRACTICE PROJECT
   - One specific mini-project using "{skill}" relevant to "{role}"

6. HOW THIS HELPS YOUR SCORE
   - Plain English: why this +{round(score_impact * 100, 1)}% boost matters for getting this job

Keep it practical, specific and encouraging.
""".strip()

    try:
        response = _gemini.generate_content(prompt)
        return {
            "skill":   skill,
            "role":    role,
            "roadmap": response.text,
            "context": context,
        }
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Gemini API error: {str(exc)}",
        )