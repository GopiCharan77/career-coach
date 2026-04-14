class XAIExplainer:

    def explain_recommendation(self, title: str, jaccard: float,
                                sal_norm: float, demand: float,
                                volatility: float,
                                matched_count: int = 0,
                                total_job_skills: int = 0) -> str:
        parts = []

        # skill overlap explanation (new primary metric)
        if total_job_skills > 0:
            pct = round((matched_count / total_job_skills) * 100)
            if matched_count == total_job_skills:
                parts.append(f"you match all {matched_count} required skills (100% coverage)")
            elif matched_count > 0:
                parts.append(
                    f"you match {matched_count} of {total_job_skills} "
                    f"required skills ({pct}% coverage)"
                )

        if sal_norm >= 0.6:
            parts.append("above-average salary")
        elif sal_norm >= 0.35:
            parts.append("competitive salary")

        if demand >= 0.6:
            parts.append("high market demand")
        elif demand >= 0.3:
            parts.append("steady market demand")

        if volatility < 0.25:
            parts.append("stable career outlook")

        if not parts:
            return f"'{title}' is a potential match — build more skills to improve your score."

        return f"Recommended for '{title}' — " + ", ".join(parts) + "."

    def build_roadmap(self, skill_impacts: list[dict]) -> list[dict]:
        time_est = {
            0: "1–2 weeks", 1: "2–4 weeks", 2: "1–2 months",
            3: "2–3 months", 4: "3–6 months",
        }
        return [
            {
                "step":           i + 1,
                "skill":          item['skill'],
                "estimated_time": time_est.get(i, "varies"),
                "why":            item['explanation'],
                "resources": [
                    f"Search: '{item['skill']} beginner tutorial'",
                    f"Practice: build a project using {item['skill']}",
                ],
            }
            for i, item in enumerate(skill_impacts[:6])
        ]

    def explain_comparison(self, a: dict, b: dict) -> dict:
        sal_winner = a['title'] if a['salary_normalized'] >= b['salary_normalized'] else b['title']
        dem_winner = a['title'] if a['role_demand']       >= b['role_demand']       else b['title']
        safe_role  = a['title'] if a['risk_score']        <= b['risk_score']        else b['title']
        return {
            "salary_winner": sal_winner,
            "demand_winner": dem_winner,
            "safer_role":    safe_role,
            "summary": (
                f"{sal_winner} offers higher pay, {dem_winner} has stronger "
                f"market demand, and {safe_role} is the more stable long-term choice."
            ),
        }