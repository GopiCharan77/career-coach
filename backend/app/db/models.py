from sqlalchemy import Column, Integer, String, Float, Boolean, Text, ARRAY
from sqlalchemy.orm import relationship
from .database import Base

class Job(Base):
    __tablename__ = "jobs"
    id              = Column(Integer, primary_key=True, index=True)
    title           = Column(String(300))
    company_name    = Column(String(300))
    location        = Column(String(300))
    via             = Column(String(200))          # "via LinkedIn" etc.
    description     = Column(Text)
    schedule_type   = Column(String(100))          # Full-time / Contractor
    work_from_home  = Column(Boolean, default=False)
    posted_at       = Column(String(100))
    search_term     = Column(String(100))          # which keyword was searched

    salary_min        = Column(Float, nullable=True)
    salary_max        = Column(Float, nullable=True)
    salary_avg        = Column(Float, nullable=True)
    salary_yearly     = Column(Float, nullable=True)
    salary_hourly     = Column(Float, nullable=True)
    salary_rate       = Column(String(50))         # "a year" / "an hour"
    salary_normalized = Column(Float, default=0.5)

    skills            = Column(ARRAY(String), default=[])  # from description_tokens

    role_demand       = Column(Float, default=0.0)
    volatility        = Column(Float, default=0.0)
    role_obsolescence = Column(Float, default=0.0)