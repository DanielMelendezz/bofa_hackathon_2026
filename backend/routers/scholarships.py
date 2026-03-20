from fastapi import APIRouter, HTTPException
from models.schemas import MatchRequest, MatchResponse
from services.scholarship_matcher import match_scholarships

router = APIRouter()


@router.post("/match", response_model=MatchResponse)
async def match_scholarships_endpoint(request: MatchRequest):
    if not request.profile:
        raise HTTPException(status_code=400, detail="Profile is required.")

    try:
        matches = await match_scholarships(request.profile, request.answers)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Matching failed: {str(e)}")

    return MatchResponse(matches=matches, profile=request.profile)
