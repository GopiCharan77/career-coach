import numpy as np
from collections import Counter
from sqlalchemy.orm import Session
from ..db.models import Job

# ── Skill normalisation map ──────────────────────────────────────
SKILL_ALIASES = {
    # ML / AI
    "ml":                          "machine learning",
    "machine learning":            "machine learning",
    "machinelearning":             "machine learning",
    "deep learning":               "machine learning",
    "dl":                          "machine learning",
    "ai":                          "machine learning",
    "artificial intelligence":     "machine learning",
    # Python
    "python3":                     "python",
    "python 3":                    "python",
    "py":                          "python",
    # R
    "r":                           "r",
    "r programming":               "r",
    "rlang":                       "r",
    # SQL variants
    "mysql":                       "sql",
    "postgresql":                  "sql",
    "postgres":                    "sql",
    "sqlite":                      "sql",
    "mssql":                       "sql",
    "sql server":                  "sql",
    "tsql":                        "sql",
    "plsql":                       "sql",
    "nosql":                       "sql",
    # BigQuery
    "bigquery":                    "bigquery",
    "big query":                   "bigquery",
    "google bigquery":             "bigquery",
    "bq":                          "bigquery",
    # Cloud
    "amazon web services":         "aws",
    "gcp":                         "gcp",
    "google cloud":                "gcp",
    "google cloud platform":       "gcp",
    "azure":                       "azure",
    "microsoft azure":             "azure",
    # BI tools
    "powerbi":                     "power_bi",
    "power bi":                    "power_bi",
    "power_bi":                    "power_bi",
    "tableau desktop":             "tableau",
    "looker studio":               "looker",
    # Spreadsheets
    "microsoft excel":             "excel",
    "ms excel":                    "excel",
    "google sheets":               "excel",
    # Spark / big data
    "apache spark":                "spark",
    "pyspark":                     "spark",
    "hadoop":                      "spark",
    "hive":                        "spark",
    # NLP / stats
    "nlp":                         "nlp",
    "natural language processing": "nlp",
    "statistics":                  "statistics",
    "stats":                       "statistics",
    "statistical analysis":        "statistics",
    # Programming
    "javascript":                  "javascript",
    "js":                          "javascript",
    "typescript":                  "javascript",
    "java":                        "java",
    "scala":                       "scala",
    "c++":                         "c++",
    "cpp":                         "c++",
    # DevOps / infra
    "kubernetes":                  "kubernetes",
    "k8s":                         "kubernetes",
    "docker container":            "docker",
    "git":                         "git",
    "github":                      "git",
    "gitlab":                      "git",
    # Data / ML libraries
    "pandas":                      "pandas",
    "numpy":                       "numpy",
    "scikit-learn":                "scikit-learn",
    "sklearn":                     "scikit-learn",
    "tensorflow":                  "tensorflow",
    "tf":                          "tensorflow",
    "pytorch":                     "pytorch",
    "torch":                       "pytorch",
    # Office
    "excel vba":                   "excel",
    "powerpoint":                  "powerpoint",
    "ms office":                   "excel",
}


# ── Normalisation helpers ────────────────────────────────────────

def normalise_skill(skill: str) -> str:
    """Lowercase + strip, then resolve through alias map."""
    s = skill.lower().strip()
    return SKILL_ALIASES.get(s, s)


def normalise_skill_set(skills: list[str]) -> set[str]:
    """Normalise a list of raw skill strings into a deduplicated set."""
    return {normalise_skill(s) for s in skills if s and s.strip()}


# ── Database helpers ─────────────────────────────────────────────

def get_all_jobs(db: Session) -> list[dict]:
    """
    Fetch every Job row and return a list of plain dicts.
    job['skills'] is always a normalised list (safe for set() conversion).
    """
    jobs = db.query(Job).all()
    result = []
    for j in jobs:
        raw_skills  = j.skills or []
        norm_skills = sorted(normalise_skill_set(raw_skills))
        result.append({
            "id":                j.id,
            "title":             j.title,
            "company_name":      j.company_name,
            "location":          j.location,
            "schedule_type":     j.schedule_type,
            "work_from_home":    j.work_from_home,
            "skills":            norm_skills,
            "raw_skills":        raw_skills,
            "salary_min":        j.salary_min,
            "salary_max":        j.salary_max,
            "salary_avg":        j.salary_avg,
            "salary_yearly":     j.salary_yearly,
            "salary_normalized": j.salary_normalized   or 0.5,
            "role_demand":       j.role_demand         or 0.5,
            "volatility":        j.volatility          or 0.2,
            "role_obsolescence": j.role_obsolescence   or 0.5,
        })
    return result


def build_skill_stats(jobs: list[dict]) -> dict[str, dict]:
    """
    Compute per-skill demand_index and obsolescence across all jobs.

    demand_index = (jobs requiring this skill) / (total jobs)
    """
    all_skills = [s for j in jobs for s in j["skills"]]
    counts     = Counter(all_skills)
    total      = max(len(jobs), 1)
    return {
        skill: {
            "demand_index": round(count / total, 4),
            "obsolescence": round(1 - count / total, 4),
        }
        for skill, count in counts.items()
    }


# ── Core scoring ─────────────────────────────────────────────────

def career_score(user_skills: set[str], job: dict) -> dict:
    """
    Compute a structured career-fit score for one (user, job) pair.

    Formula
    -------
    CareerScore =
        0.55 * overlap_score    — matched / max(|user_skills|, 1)
      + 0.20 * coverage_score   — matched / max(|job_skills|, 1)
      + 0.15 * salary_norm
      + 0.10 * role_demand

    Returns
    -------
    {
        "score":            float,   # 0–1
        "jaccard":          float,
        "matched":          list[str],
        "missing":          list[str],
        "weights": {
            "skill_overlap":  float,
            "skill_coverage": float,
            "salary":         float,
            "demand":         float,
        },
        "matched_count":    int,
        "total_job_skills": int,
    }
    """
    # Always work with sets; job["skills"] is a list from DB
    job_skills: set[str] = set(job.get("skills") or [])

    # Edge case: job has no skills listed → score of 0
    if not job_skills:
        return {
            "score":            0.0,
            "jaccard":          0.0,
            "matched":          [],
            "missing":          [],
            "weights":          {
                "skill_overlap":  0.0,
                "skill_coverage": 0.0,
                "salary":         0.0,
                "demand":         0.0,
            },
            "matched_count":    0,
            "total_job_skills": 0,
        }

    user_s  = set(user_skills)   # already normalised by caller
    matched = user_s & job_skills
    union   = user_s | job_skills

    jaccard        = len(matched) / len(union) if union else 0.0
    overlap_score  = len(matched) / max(len(user_s),    1)
    coverage_score = len(matched) / max(len(job_skills), 1)

    salary = float(job.get("salary_normalized") or 0.5)
    demand = float(job.get("role_demand")       or 0.5)

    weights = {
        "skill_overlap":  round(0.55 * overlap_score,  4),
        "skill_coverage": round(0.20 * coverage_score, 4),
        "salary":         round(0.15 * salary,          4),
        "demand":         round(0.10 * demand,          4),
    }

    return {
        "score":            round(sum(weights.values()), 4),
        "jaccard":          round(jaccard, 4),
        "matched":          sorted(matched),
        "missing":          sorted(job_skills - user_s),
        "weights":          weights,
        "matched_count":    len(matched),
        "total_job_skills": len(job_skills),
    }


# ── Skill-gap optimiser ──────────────────────────────────────────

def greedy_skill_optimizer(
    user_skills: set[str],
    job: dict,
    skill_stats: dict[str, dict],
) -> list[dict]:
    """
    For every skill the user is missing, compute the score lift gained
    by learning that single skill.  Returns items sorted by impact (desc).

    Parameters
    ----------
    user_skills  : normalised set of user skills
    job          : full job dict (must contain "skills" list)
    skill_stats  : output of build_skill_stats()

    Returns
    -------
    list of {
        "skill":        str,
        "score_impact": float,
        "demand_index": float,
        "explanation":  str,
    }
    """
    job_skills: set[str] = set(job.get("skills") or [])
    missing_skills       = sorted(job_skills - set(user_skills))

    if not missing_skills:
        return []

    base_score = career_score(user_skills, job)["score"]
    impacts    = []

    for skill in missing_skills:
        augmented_skills = set(user_skills) | {skill}
        new_score        = career_score(augmented_skills, job)["score"]
        lift             = round(new_score - base_score, 4)

        stat         = skill_stats.get(skill, {})
        demand_index = round(float(stat.get("demand_index", 0.1)), 4)

        impacts.append({
            "skill":        skill,
            "score_impact": lift,
            "demand_index": demand_index,
            "explanation": (
                f"Learning '{skill}' would raise your match score by "
                f"+{lift * 100:.1f}% for this role "
                f"(market demand: {round(demand_index * 100)}%)."
            ),
        })

    return sorted(impacts, key=lambda x: x["score_impact"], reverse=True)


# ── Roadmap generator ────────────────────────────────────────────

def build_skill_roadmap(impacts: list[dict], top_n: int = 3) -> list[dict]:
    """
    Take the sorted output of greedy_skill_optimizer and return
    a concise roadmap for the top-n most impactful skills.

    Each item:
    {
        "skill":       str,
        "impact":      float,
        "priority":    int,       # 1 = most impactful
        "suggestion":  str,
    }
    """
    roadmap    = []
    candidates = [item for item in impacts if item["score_impact"] > 0][:top_n]

    for rank, item in enumerate(candidates, start=1):
        roadmap.append({
            "skill":      item["skill"],
            "impact":     item["score_impact"],
            "priority":   rank,
            "suggestion": (
                f"Priority #{rank}: Learn '{item['skill']}' "
                f"(+{item['score_impact'] * 100:.1f}% score boost, "
                f"{round(item['demand_index'] * 100)}% market demand). "
                f"Search for free courses on Coursera, YouTube, or the "
                f"official documentation to get started."
            ),
        })

    return roadmap


# ── XAI explanation builder ──────────────────────────────────────

def build_explanation(
    job_title: str,
    sc: dict,
    job: dict,
) -> str:
    """
    Generate a plain-English explanation for why a role was recommended.

    Parameters
    ----------
    job_title : str
    sc        : output dict from career_score()
    job       : full job dict
    """
    matched_count    = sc["matched_count"]
    total_job_skills = sc["total_job_skills"]
    matched          = sc["matched"]
    missing          = sc["missing"]
    demand           = float(job.get("role_demand", 0.5))
    salary           = float(job.get("salary_normalized", 0.5))

    # Skill match sentence
    if matched_count == 0:
        skill_sentence = (
            f"You currently match none of the {total_job_skills} "
            f"required skills for '{job_title}'."
        )
    elif matched_count == total_job_skills:
        skill_sentence = (
            f"You match all {total_job_skills} skills required for '{job_title}'. "
            f"Excellent fit!"
        )
    else:
        skill_list     = ", ".join(matched[:5])
        skill_sentence = (
            f"You match {matched_count} of {total_job_skills} required skills "
            f"for '{job_title}' ({skill_list}"
            f"{'...' if len(matched) > 5 else ''})."
        )

    # Missing skills sentence
    if missing:
        gap_list     = ", ".join(missing[:3])
        gap_sentence = (
            f" Learning {gap_list}"
            f"{'...' if len(missing) > 3 else ''} "
            f"would significantly improve your chances."
        )
    else:
        gap_sentence = ""

    # Market context sentence
    if demand >= 0.7:
        market_sentence = " This role is in high demand in the current market."
    elif demand >= 0.4:
        market_sentence = " This role has steady market demand."
    else:
        market_sentence = " Market demand for this role is currently moderate."

    if salary >= 0.7:
        salary_sentence = " Salary prospects are excellent."
    elif salary >= 0.4:
        salary_sentence = " Salary prospects are competitive."
    else:
        salary_sentence = ""

    return (
        skill_sentence
        + gap_sentence
        + market_sentence
        + salary_sentence
    ).strip()


# ── Risk analysis ────────────────────────────────────────────────

def risk_analysis(job: dict) -> dict:
    """
    Compute an automation / market-risk score for a given role.

    risk_score = 0.4 * volatility + 0.4 * obsolescence + 0.2 * (1 - demand)
    """
    volatility   = float(job.get("volatility",        0.2))
    obsolescence = float(job.get("role_obsolescence", 0.5))
    demand       = float(job.get("role_demand",        0.5))

    risk_score = round(
        0.4 * volatility + 0.4 * obsolescence + 0.2 * (1 - demand),
        4,
    )

    if risk_score < 0.30:
        level  = "Low"
        reason = (
            "Stable role: consistent market demand, low skill "
            "obsolescence, and low salary volatility."
        )
    elif risk_score < 0.55:
        level  = "Medium"
        reason = (
            "Moderate risk: some salary variance or emerging skill "
            "obsolescence. Upskilling keeps you competitive."
        )
    else:
        level  = "High"
        reason = (
            "High volatility and declining demand detected. "
            "Consider specialising or pivoting to adjacent roles."
        )

    return {
        "risk_score":       risk_score,
        "risk_level":       level,
        "risk_explanation": reason,
    }