import pandas as pd
import numpy as np
import ast
from sklearn.preprocessing import MinMaxScaler

def load_and_clean(csv_path: str) -> pd.DataFrame:
    df = pd.read_csv(csv_path, index_col=0)

    # ── 1. Drop truly useless columns ───────────────────────────────
    drop_cols = ['job_id', 'thumbnail', 'extensions', 'commute_time',
                 'date_time', 'search_location']
    df.drop(columns=[c for c in drop_cols if c in df.columns], inplace=True)

    # ── 2. Fix title / company / location ───────────────────────────
    for col in ['title', 'company_name', 'location', 'via', 'search_term']:
        df[col] = df[col].fillna('Unknown').str.strip()

    # ── 3. Parse description_tokens safely ──────────────────────────
    # Column looks like: ['python', 'sql', 'tableau']
    def parse_tokens(val):
        if pd.isna(val) or val == '[]' or val == '':
            return []
        try:
            result = ast.literal_eval(val)
            return [s.lower().strip() for s in result if isinstance(s, str)]
        except Exception:
            return []

    df['skills'] = df['description_tokens'].apply(parse_tokens)
    df.drop(columns=['description_tokens'], inplace=True)

    # ── 4. Salary cleanup ───────────────────────────────────────────
    def safe_float(val):
        try:
            return float(val)
        except (ValueError, TypeError):
            return np.nan

    df['salary_min']    = df['salary_min'].apply(safe_float)
    df['salary_max']    = df['salary_max'].apply(safe_float)
    df['salary_avg']    = df['salary_avg'].apply(safe_float)
    df['salary_yearly'] = df['salary_yearly'].apply(safe_float)
    df['salary_hourly'] = df['salary_hourly'].apply(safe_float)

    # Fill salary_avg from min/max if missing
    mask = df['salary_avg'].isna()
    df.loc[mask, 'salary_avg'] = (
        df.loc[mask, 'salary_min'].fillna(0) +
        df.loc[mask, 'salary_max'].fillna(0)
    ) / 2

    # Standardize everything to yearly
    df['salary_standardized'] = df['salary_yearly'].fillna(
        df['salary_hourly'].fillna(0) * 2080   # 40hrs * 52 weeks
    )
    df['salary_standardized'] = df['salary_standardized'].replace(0, np.nan)

    # Normalize 0–1 for ML use
    scaler = MinMaxScaler()
    valid = df['salary_standardized'].notna()
    df.loc[valid, 'salary_normalized'] = scaler.fit_transform(
        df.loc[valid, 'salary_standardized'].values.reshape(-1, 1)
    ).flatten()
    df['salary_normalized'] = df['salary_normalized'].fillna(0.5)

    # ── 5. Boolean work_from_home ────────────────────────────────────
    df['work_from_home'] = df['work_from_home'].apply(
        lambda x: True if str(x).strip().lower() == 'true' else False
    )

    # ── 6. Drop rows with no title or description ────────────────────
    df.dropna(subset=['title', 'description'], inplace=True)
    df.reset_index(drop=True, inplace=True)

    return df


def compute_skill_market(df: pd.DataFrame) -> dict:
    """
    For every unique skill, calculate:
      demand_index   = fraction of jobs requiring it (0–1)
      obsolescence   = 1 - demand_index
    """
    from collections import Counter
    all_skills = [s for skills in df['skills'] for s in skills]
    counts = Counter(all_skills)
    total = len(df)
    return {
        skill: {
            "demand_index": round(count / total, 4),
            "obsolescence": round(1 - count / total, 4)
        }
        for skill, count in counts.items()
    }


def compute_role_intelligence(df: pd.DataFrame, skill_stats: dict) -> pd.DataFrame:
    """
    For each job row compute:
      role_demand       = avg demand of its skills
      volatility        = std dev of skill demands
      role_obsolescence = avg obsolescence of its skills
    """
    records = []
    for _, row in df.iterrows():
        skills = row['skills']
        if not skills:
            records.append({"role_demand": 0.5, "volatility": 0.2, "role_obsolescence": 0.5})
            continue
        demands = [skill_stats.get(s, {}).get('demand_index', 0.1) for s in skills]
        records.append({
            "role_demand":       round(float(np.mean(demands)), 4),
            "volatility":        round(float(np.std(demands)) if len(demands) > 1 else 0.1, 4),
            "role_obsolescence": round(float(np.mean([1 - d for d in demands])), 4),
        })
    return pd.DataFrame(records)