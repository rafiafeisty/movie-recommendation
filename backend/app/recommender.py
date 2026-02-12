from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def build_recommender(df):
    df = df.copy()
    df['combined'] = (
        df['overview'] + ' ' +
        df['genre_list'] + ' ' +
        df['keywords']
    )

    tfidf = TfidfVectorizer(stop_words="english", max_features=5000)
    tfidf_matrix = tfidf.fit_transform(df['combined'])

    return df, tfidf_matrix, tfidf


def get_recommendations(movie_name, df, tfidf_matrix, top_n=10):
    idx_list = df[df['title'].str.lower() == movie_name.lower()].index

    if len(idx_list) == 0:
        return []

    idx = idx_list[0]

    cosine_scores = cosine_similarity(
        tfidf_matrix[idx], tfidf_matrix
    ).flatten()

    sorted_indices = cosine_scores.argsort()[::-1]

    recommendations = []
    seen = set()

    for i in sorted_indices:
        title = df.iloc[i]['title']
        if title.lower() == movie_name.lower() or title.lower() in seen:
            continue

        seen.add(title.lower())
        recommendations.append({
            "title": title,
            "similarity": round(float(cosine_scores[i]), 3),
            "genres": df.iloc[i]['genre_list']
        })

        if len(recommendations) == top_n:
            break

    return recommendations
