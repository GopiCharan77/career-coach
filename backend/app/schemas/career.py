from pydantic import BaseModel
from typing import List, Optional

class RecommendRequest(BaseModel):
    user_skills: List[str]
    top_n: Optional[int] = 5

class SkillGapRequest(BaseModel):
    user_skills: List[str]
    job_id: int

class CompareRequest(BaseModel):
    job_id_a: int
    job_id_b: int
    user_skills: List[str]