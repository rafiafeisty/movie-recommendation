from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from app.data_loader import load_and_prepare_data
from app.recommender import build_recommender, get_recommendations
from app.schemas import RecommendationResponse

app = FastAPI(title="Movie Recommendation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

df = load_and_prepare_data()
df, tfidf_matrix, tfidf = build_recommender(df)


@app.get("/recommend", response_model=RecommendationResponse)
def recommend(movie: str = Query(..., example="Batman")):
    results = get_recommendations(movie, df, tfidf_matrix)
    return {
        "movie": movie,
        "results": results
    }
