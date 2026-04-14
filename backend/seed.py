import sys, os
sys.path.append(os.path.dirname(__file__))

from app.db.database import engine, SessionLocal
from app.db.models import Base, Job
from app.ml.preprocessor import (
    load_and_clean, compute_skill_market, compute_role_intelligence
)
import math

# Create all tables
Base.metadata.create_all(bind=engine)

CSV_PATH = os.path.join(os.path.dirname(__file__), "data", "gsearch_jobs.csv")

print("Loading and cleaning CSV...")
df = load_and_clean(CSV_PATH)
print(f"  {len(df)} rows after cleaning")

print("Computing skill market stats...")
skill_stats = compute_skill_market(df)
print(f"  {len(skill_stats)} unique skills found")

print("Computing role intelligence...")
ri_df = compute_role_intelligence(df, skill_stats)

print("Inserting into PostgreSQL...")
db = SessionLocal()

# Clear existing data first (re-runnable)
db.query(Job).delete()
db.commit()

batch = []
for i, (_, row) in enumerate(df.iterrows()):
    ri = ri_df.iloc[i]

    def safe(val, default=None):
        if val is None: return default
        try:
            f = float(val)
            return default if math.isnan(f) else f
        except (ValueError, TypeError):
            return default

    job = Job(
        title           = str(row['title'])[:300],
        company_name    = str(row.get('company_name', 'Unknown'))[:300],
        location        = str(row.get('location', ''))[:300],
        via             = str(row.get('via', ''))[:200],
        description     = str(row.get('description', '')),
        schedule_type   = str(row.get('schedule_type', ''))[:100],
        work_from_home  = bool(row.get('work_from_home', False)),
        posted_at       = str(row.get('posted_at', ''))[:100],
        search_term     = str(row.get('search_term', ''))[:100],
        salary_min        = safe(row.get('salary_min')),
        salary_max        = safe(row.get('salary_max')),
        salary_avg        = safe(row.get('salary_avg')),
        salary_yearly     = safe(row.get('salary_yearly')),
        salary_hourly     = safe(row.get('salary_hourly')),
        salary_rate       = str(row.get('salary_rate', ''))[:50],
        salary_normalized = safe(row.get('salary_normalized'), 0.5),
        skills            = row['skills'],
        role_demand       = float(ri['role_demand']),
        volatility        = float(ri['volatility']),
        role_obsolescence = float(ri['role_obsolescence']),
    )
    batch.append(job)

    if len(batch) >= 500:
        db.bulk_save_objects(batch)
        db.commit()
        batch = []
        print(f"  Inserted {i+1} rows...")

if batch:
    db.bulk_save_objects(batch)
    db.commit()

db.close()
print(f"Done! {len(df)} jobs inserted into PostgreSQL.")