# endpoints.py
from fastapi import FastAPI
from pydantic import BaseModel
import pandas as pd
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib
from sklearn.metrics.pairwise import cosine_similarity
from fastapi.middleware.cors import CORSMiddleware

origins = [
    "http://localhost:3000",  # your React app
    "http://127.0.0.1:3000",
]



# ----------------- Load models and data -----------------
# Best-seller model
model = joblib.load("best_seller_model.pkl")
le_category = joblib.load("category_encoder.pkl")

# Semantic search data
df = pd.read_pickle("products_with_embeddings_st.pkl")
product_embeddings = np.vstack(df['embedding'].to_numpy())
st_model = SentenceTransformer('all-MiniLM-L6-v2')

# ----------------- FastAPI app -----------------
app = FastAPI(title="Product API with Prediction and Semantic Search")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # or ["*"] to allow all (less secure)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------- Schemas -----------------
class Product(BaseModel):
    asin: str
    category: str
    sellers_count: int
    rank: int
    rating: float
    reviews_count: int
    price: float

class SemanticSearchRequest(BaseModel):
    query: str
    top_k: int = 10

# ----------------- Best-seller prediction endpoint -----------------
@app.post("/predict_best_seller")
def predict_best_seller(product: Product):
    category_encoded = le_category.transform([product.category])[0]
    df_input = pd.DataFrame([{
        'sellers_count': product.sellers_count,
        'rank': product.rank,
        'rating': product.rating,
        'reviews_count': product.reviews_count,
        'price': product.price,
        'category_encoded': category_encoded
    }])
    prediction = model.predict(df_input)[0]
    probability = model.predict_proba(df_input)[0][1]

    return {
        "asin": product.asin,
        "is_best_seller": bool(prediction),
        "probability": float(probability),
        "rank_threshold": 50
    }

# ----------------- Semantic search endpoint -----------------
@app.post("/semantic_search_st")
def semantic_search_st(request: SemanticSearchRequest):
    # Encode query
    query_embedding = st_model.encode([request.query])

    # Compute cosine similarity
    similarities = cosine_similarity(query_embedding, product_embeddings)[0]

    # Get top-k
    top_idx = similarities.argsort()[::-1][:request.top_k]
    results = df.iloc[top_idx].copy()
    results['score'] = similarities[top_idx]

    return {
        "query": request.query,
        "results": results[['asin','product_link','category','price','rating','reviews_count','score']].to_dict(orient='records')
    }
