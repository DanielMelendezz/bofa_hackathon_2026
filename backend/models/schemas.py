from typing import Optional
from pydantic import BaseModel


class UserProfile(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    gpa: Optional[float] = None
    major: Optional[str] = None
    school: Optional[str] = None
    year_in_school: Optional[str] = None  # high_school | freshman | sophomore | junior | senior | graduate
    graduation_year: Optional[int] = None
    state: Optional[str] = None
    ethnicity: Optional[str] = None
    gender: Optional[str] = None
    first_gen: Optional[bool] = None
    financial_need: Optional[bool] = None
    us_citizen: Optional[bool] = None
    military_affiliation: Optional[bool] = None
    skills: list[str] = []
    activities: list[str] = []
    awards: list[str] = []
    work_experience: list[str] = []
    volunteer_work: list[str] = []
    projects: list[str] = []
    is_stem: Optional[bool] = None
    is_business: Optional[bool] = None
    is_healthcare: Optional[bool] = None
    is_arts: Optional[bool] = None
    missing_fields: list[str] = []


class FollowUpAnswer(BaseModel):
    field: str
    value: str


class MatchRequest(BaseModel):
    profile: UserProfile
    answers: list[FollowUpAnswer] = []


class Scholarship(BaseModel):
    id: str
    name: str
    organization: str
    amount: str
    deadline: str
    description: str
    requirements: list[str]
    url: str
    tags: list[str]


class ScholarshipMatch(BaseModel):
    scholarship: Scholarship
    fit_score: int
    match_reasons: list[str]
    missing_requirements: list[str]


class MatchResponse(BaseModel):
    matches: list[ScholarshipMatch]
    profile: UserProfile


class ParseResponse(BaseModel):
    profile: UserProfile
    raw_text_length: int
