import json
from models.schemas import UserProfile, FollowUpAnswer, ScholarshipMatch, Scholarship
from services.vector_store import search_scholarships
from services.llm_client import chat_json

MATCHING_SYSTEM = """You are a scholarship matching expert with deep knowledge of scholarship eligibility criteria.
Evaluate student profiles against scholarship requirements honestly and precisely.
Return ONLY valid JSON — no markdown, no explanation, no code fences."""

MATCHING_PROMPT = """Given this student profile, evaluate each scholarship and score how well the student matches.

Student Profile:
{profile}

Evaluate ALL of the following scholarships and return a JSON array. For each scholarship include:
- "scholarship_id": the id field (string, must match exactly)
- "fit_score": integer 0-100
  * 90-100: Student clearly meets ALL major requirements — strong match
  * 70-89: Student meets most requirements, minor gaps
  * 50-69: Student meets some requirements but notable gaps
  * 30-49: Significant mismatches, unlikely to qualify
  * 0-29: Student is ineligible or clearly not a good fit
- "match_reasons": array of 2-3 specific strings explaining WHY they match (reference actual profile details)
- "missing_requirements": array of strings listing requirements the student doesn't meet or we're uncertain about (empty array if fully qualified)

Be realistic and differentiated — not every scholarship should be 80+. Only include scholarships with fit_score >= 30.

Scholarships to evaluate:
{scholarships}

Return ONLY a JSON array. Nothing else."""


def build_profile_text(profile: UserProfile) -> str:
    """Convert a UserProfile into a rich text description for embedding."""
    parts = []
    if profile.name:
        parts.append(f"Name: {profile.name}")
    if profile.major:
        parts.append(f"Major: {profile.major}")
    if profile.school:
        parts.append(f"School: {profile.school}")
    if profile.year_in_school:
        parts.append(f"Year: {profile.year_in_school}")
    if profile.gpa:
        parts.append(f"GPA: {profile.gpa}")
    if profile.state:
        parts.append(f"State: {profile.state}")
    if profile.ethnicity:
        parts.append(f"Ethnicity: {profile.ethnicity}")
    if profile.gender:
        parts.append(f"Gender: {profile.gender}")
    if profile.first_gen is not None:
        parts.append(f"First-generation college student: {profile.first_gen}")
    if profile.financial_need is not None:
        parts.append(f"Financial need: {profile.financial_need}")
    if profile.us_citizen is not None:
        parts.append(f"US citizen: {profile.us_citizen}")
    if profile.military_affiliation is not None:
        parts.append(f"Military affiliation: {profile.military_affiliation}")
    if profile.skills:
        parts.append(f"Skills: {', '.join(profile.skills)}")
    if profile.activities:
        parts.append(f"Activities: {', '.join(profile.activities)}")
    if profile.awards:
        parts.append(f"Awards: {', '.join(profile.awards)}")
    if profile.work_experience:
        parts.append(f"Work experience: {', '.join(profile.work_experience)}")
    if profile.volunteer_work:
        parts.append(f"Volunteer work: {', '.join(profile.volunteer_work)}")
    if profile.projects:
        parts.append(f"Projects: {', '.join(profile.projects)}")

    field_flags = []
    if profile.is_stem:
        field_flags.append("STEM")
    if profile.is_business:
        field_flags.append("Business")
    if profile.is_healthcare:
        field_flags.append("Healthcare")
    if profile.is_arts:
        field_flags.append("Arts/Humanities")
    if field_flags:
        parts.append(f"Field: {', '.join(field_flags)}")

    return "\n".join(parts)


def apply_follow_up_answers(profile: UserProfile, answers: list[FollowUpAnswer]) -> UserProfile:
    """Merge follow-up question answers back into the profile."""
    for answer in answers:
        val = answer.value.strip()
        field = answer.field

        if field == "gpa":
            try:
                profile.gpa = float(val)
            except ValueError:
                pass
        elif field == "major":
            profile.major = val
        elif field == "year_in_school":
            profile.year_in_school = val
        elif field == "state":
            profile.state = val.upper()[:2]
        elif field == "ethnicity":
            profile.ethnicity = val
        elif field == "gender":
            profile.gender = val
        elif field == "first_gen":
            profile.first_gen = val.lower() in ("yes", "true", "1")
        elif field == "financial_need":
            profile.financial_need = val.lower() in ("yes", "true", "1")
        elif field == "us_citizen":
            profile.us_citizen = val.lower() in ("yes", "true", "1")
        elif field == "military_affiliation":
            profile.military_affiliation = val.lower() in ("yes", "true", "1")

    return profile


async def match_scholarships(
    profile: UserProfile,
    answers: list[FollowUpAnswer],
) -> list[ScholarshipMatch]:
    enriched_profile = apply_follow_up_answers(profile, answers)
    profile_text = build_profile_text(enriched_profile)

    candidates = search_scholarships(profile_text, n_results=25)
    if not candidates:
        return []

    profile_json = json.dumps(enriched_profile.model_dump(), indent=2)
    scholarships_json = json.dumps(candidates, indent=2)
    prompt = MATCHING_PROMPT.format(profile=profile_json, scholarships=scholarships_json)

    raw_matches = chat_json(MATCHING_SYSTEM, prompt)

    id_to_scholarship = {s["id"]: s for s in candidates}

    results: list[ScholarshipMatch] = []
    for m in raw_matches:
        sid = m.get("scholarship_id")
        if sid not in id_to_scholarship:
            continue
        s = id_to_scholarship[sid]
        results.append(
            ScholarshipMatch(
                scholarship=Scholarship(**s),
                fit_score=int(m.get("fit_score", 0)),
                match_reasons=m.get("match_reasons") or [],
                missing_requirements=m.get("missing_requirements") or [],
            )
        )

    results.sort(key=lambda x: x.fit_score, reverse=True)
    return results[:15]
