import pandas as pd
from ast import literal_eval

def safe_literal_eval(x):
    if isinstance(x, str):
        return literal_eval(x)
    return []

def load_and_prepare_data():
    df_meta = pd.read_csv("data/movies_metadata.csv")
    df_links = pd.read_csv("data/links_small.csv")
    df_ratings = pd.read_csv("data/ratings_small.csv")
    df_keywords = pd.read_csv("data/keywords.csv")
    df_credits = pd.read_csv("data/credits.csv")

    df_meta = df_meta[df_meta['id'].str.isnumeric()]
    df_meta['id'] = df_meta['id'].astype(int)

    df_meta = df_meta.merge(df_credits, on='id', how='left')
    df_meta = df_meta.merge(df_keywords, on='id', how='left')

    df_links = df_links.dropna(subset=['tmdbId'])
    df_links['tmdbId'] = df_links['tmdbId'].astype(int)

    df_meta = df_meta.merge(
        df_links, left_on='id', right_on='tmdbId', how='inner'
    )

    df = df_meta.merge(df_ratings, on='movieId', how='left')

    df['genres'] = df['genres'].apply(safe_literal_eval)
    df['genre_list'] = df['genres'].apply(
        lambda x: [i['name'] for i in x] if isinstance(x, list) else []
    )

    df['keywords'] = df['keywords'].apply(safe_literal_eval)

    df['genre_list'] = df['genre_list'].apply(lambda x: ' '.join(x))
    df['keywords'] = df['keywords'].apply(lambda x: ' '.join(i['name'] for i in x))

    df['overview'] = df['overview'].fillna('')

    return df
