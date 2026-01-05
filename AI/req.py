import requests

url = "http://127.0.0.1:8000/semantic_search_st"

queries = [
    "Affordable electronics under fifty dollars with high ratings",
    "Books with more than one thousand reviews",
    "Top-rated gift cards priced at fifty dollars",
    "Best value-for-money kitchen appliances",
    "Popular toys for children with at least 4.5 stars"
]

for q in queries:
    response = requests.post(url, json={"query": q, "top_k": 5})
    print(f"\nQuery: {q}")
    results = response.json()['results']
    for i, r in enumerate(results):
        print(f"{i+1}. {r['category']} - {r['product_link']} - ${r['price']} - Score: {r['score']:.3f}")
