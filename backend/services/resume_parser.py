import io
import pdfplumber
from models.schemas import UserProfile
from services.llm_client import chat_json

EXTRACTION_SYSTEM = """You are an expert resume parser. Extract structured information from resumes with precision.
Return ONLY valid JSON — no markdown, no explanation, no code fences."""

EXTRACTION_PROMPT = """Extract the following fields from this resume. If a field is not present or cannot be reasonably inferred, use null.

Fields to extract:
- name (string)
- email (string or null)
- phone (string or null)
- gpa (number or null, e.g. 3.8)
- major (string or null — the student's field of study)
- school (string or null — college/university name)
- year_in_school (one of: "high_school", "freshman", "sophomore", "junior", "senior", "graduate", or null)
- graduation_year (integer or null)
- state (string, 2-letter US state code or null — infer from school/address if possible)
- skills (array of strings — technical skills, languages, tools, frameworks)
- activities (array of strings — clubs, organizations, sports, extracurriculars)
- awards (array of strings — honors, scholarships, recognitions)
- work_experience (array of strings — each entry as "Role at Company (Year)" format)
- volunteer_work (array of strings)
- projects (array of strings — notable projects with brief description)
- is_stem (boolean — is their field STEM-related?)
- is_business (boolean — is their field business/finance/economics-related?)
- is_healthcare (boolean — is their field healthcare/medicine/nursing-related?)
- is_arts (boolean — is their field arts/humanities/social science-related?)

Resume text:
{resume_text}

Return ONLY a JSON object with the above fields. Nothing else."""


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    text_parts = []
    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
    return "\n".join(text_parts)


def identify_missing_fields(profile: UserProfile) -> list[str]:
    """Return a list of field names that are important but missing from the parsed profile."""
    missing = []
    if profile.gpa is None:
        missing.append("gpa")
    if profile.major is None:
        missing.append("major")
    if profile.year_in_school is None:
        missing.append("year_in_school")
    if profile.state is None:
        missing.append("state")
    if profile.first_gen is None:
        missing.append("first_gen")
    if profile.financial_need is None:
        missing.append("financial_need")
    if profile.us_citizen is None:
        missing.append("us_citizen")
    if profile.military_affiliation is None:
        missing.append("military_affiliation")
    return missing


async def parse_resume(pdf_bytes: bytes) -> UserProfile:
    resume_text = extract_text_from_pdf(pdf_bytes)
    if not resume_text.strip():
        raise ValueError("Could not extract text from the uploaded PDF. Please ensure the PDF is not image-only.")

    prompt = EXTRACTION_PROMPT.format(resume_text=resume_text[:6000])
    data = chat_json(EXTRACTION_SYSTEM, prompt)

    profile = UserProfile(
        name=data.get("name"),
        email=data.get("email"),
        phone=data.get("phone"),
        gpa=data.get("gpa"),
        major=data.get("major"),
        school=data.get("school"),
        year_in_school=data.get("year_in_school"),
        graduation_year=data.get("graduation_year"),
        state=data.get("state"),
        skills=data.get("skills") or [],
        activities=data.get("activities") or [],
        awards=data.get("awards") or [],
        work_experience=data.get("work_experience") or [],
        volunteer_work=data.get("volunteer_work") or [],
        projects=data.get("projects") or [],
        is_stem=data.get("is_stem"),
        is_business=data.get("is_business"),
        is_healthcare=data.get("is_healthcare"),
        is_arts=data.get("is_arts"),
    )

    profile.missing_fields = identify_missing_fields(profile)
    return profile
