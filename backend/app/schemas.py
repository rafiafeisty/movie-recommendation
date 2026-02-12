from pydantic import BaseModel
from typing import List

class Recommendation(BaseModel):
    title: str
    similarity: float
    genres: str

class RecommendationResponse(BaseModel):
    movie: str
    results: List[Recommendation]
