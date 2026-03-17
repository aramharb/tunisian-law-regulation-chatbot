"""
RAG-enabled Legal Assistant Backend
Performs similarity search on laws before invoking LLM
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from sentence_transformers import SentenceTransformer
import numpy as np
import requests
import json
import os

app = Flask(__name__)
CORS(app)

# Configuration
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
OPENROUTER_KEY = os.environ.get("OPENROUTER_KEY", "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")
LAWS_FILE = os.path.join(os.path.dirname(__file__), "..", "src", "laws.json")

# Weight configuration for similarity search
WEIGHTS = {
    "النص القانوني": 0.6,      # Legal text - highest weight
    "تفسير_الباب": 0.25,       # Chapter explanation
    "تفسير_القسم": 0.15        # Section explanation
}

# Global variables for model and embeddings
model = None
data = None
doc_embeddings = None


def load_model():
    """Load the sentence transformer model"""
    global model
    print("Loading multilingual similarity model...")
    model = SentenceTransformer('sentence-transformers/paraphrase-multilingual-mpnet-base-v2')
    print("Model loaded successfully!")


def load_laws():
    """Load laws from JSON file"""
    global data
    print(f"Loading laws from {LAWS_FILE}...")
    with open(LAWS_FILE, 'r', encoding='utf-8') as file:
        data = json.load(file)
    print(f"Loaded {len(data)} law entries")


def precompute_embeddings():
    """Pre-compute embeddings for all law documents"""
    global doc_embeddings
    print("Pre-computing embeddings for all documents...")
    
    embeddings_texts = {
        "النص القانوني": [],
        "تفسير_الباب": [],
        "تفسير_القسم": []
    }
    
    for item in data:
        legal_text = item.get("النص القانوني", "") or ""
        bab_exp = item.get("تفسير_الباب", "") or ""
        qism_exp = item.get("تفسير_القسم", "") or ""
        
        embeddings_texts["النص القانوني"].append(legal_text)
        embeddings_texts["تفسير_الباب"].append(bab_exp)
        embeddings_texts["تفسير_القسم"].append(qism_exp)
    
    doc_embeddings = {}
    for field, texts in embeddings_texts.items():
        print(f"  Encoding {field}...")
        doc_embeddings[field] = model.encode(texts, show_progress_bar=True, convert_to_numpy=True)
    
    print("Embeddings computed successfully!")


def weighted_similarity_search(query: str, top_k: int = 5):
    """
    Perform weighted similarity search across multiple fields
    
    Args:
        query: Search query in Arabic
        top_k: Number of top results to return
    
    Returns:
        List of (index, score, document) tuples
    """
    query_embedding = model.encode(query, convert_to_numpy=True)
    
    scores = np.zeros(len(data))
    
    for field, weight in WEIGHTS.items():
        if field in doc_embeddings and weight > 0:
            field_embeddings = doc_embeddings[field]
            
            similarities = np.array([
                np.dot(query_embedding, emb) / (np.linalg.norm(query_embedding) * np.linalg.norm(emb) + 1e-8)
                if np.linalg.norm(emb) > 0 else 0
                for emb in field_embeddings
            ])
            
            scores += weight * similarities
    
    top_indices = np.argsort(scores)[::-1][:top_k]
    
    results = []
    for idx in top_indices:
        results.append({
            "index": int(idx),
            "score": float(scores[idx]),
            "document": data[idx]
        })
    
    return results


def build_rag_prompt(query: str, relevant_laws: list) -> str:
    """Build the prompt with retrieved laws for RAG"""
    laws_context = "\n\n".join([
        f"الفصل {law['document'].get('فصل', 'غير محدد')}:\n"
        f"الباب: {law['document'].get('باب', 'غير محدد')}\n"
        f"القسم: {law['document'].get('قسم', 'غير محدد')}\n"
        f"النص القانوني: {law['document'].get('النص القانوني', '')}"
        for law in relevant_laws
    ])
    
    prompt = f"""أنت مساعد قانوني عسكري متخصص في القانون العسكري التونسي.
أجب باللغة العربية فقط.

بناءً على النصوص القانونية التالية المستخرجة من مجلة المرافعات العسكرية:

{laws_context}

قم بتحليل والرد على الاستفسار القانوني التالي:
{query}

قدّم تفسيرًا قانونيًا واضحًا ودقيقًا، مع الإشارة إلى الفصول القانونية ذات الصلة.
تنبيه: هذه الإجابة لأغراض معلوماتية ولا تُغني عن استشارة محامٍ مختص أو ضابط الشؤون القانونية العسكرية."""
    
    return prompt


@app.route('/api/chat', methods=['POST'])
def chat():
    """Main chat endpoint with RAG"""
    try:
        body = request.get_json()
        messages = body.get('messages', [])
        model_name = body.get('model', 'nvidia/nemotron-3-nano-30b-a3b:free')
        
        # Extract user query from messages
        user_query = ""
        for msg in messages:
            if msg.get('role') == 'user':
                user_query = msg.get('content', '')
        
        if not user_query:
            return jsonify({"error": "No user query provided"}), 400
        
        # Perform RAG: retrieve relevant laws
        print(f"Performing RAG search for: {user_query[:50]}...")
        relevant_laws = weighted_similarity_search(user_query, top_k=5)
        
        # Build augmented prompt
        augmented_prompt = build_rag_prompt(user_query, relevant_laws)
        
        # Call OpenRouter API
        response = requests.post(
            url=OPENROUTER_URL,
            headers={
                "Authorization": f"Bearer {OPENROUTER_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": model_name,
                "messages": [
                    {"role": "user", "content": augmented_prompt}
                ],
            },
            timeout=60
        )
        
        if response.status_code != 200:
            print(f"OpenRouter error: {response.status_code} - {response.text}")
            return jsonify({"error": "LLM request failed"}), 500
        
        result = response.json()
        
        # Add retrieved laws metadata to response
        result['retrieved_laws'] = [
            {
                "فصل": law['document'].get('فصل'),
                "باب": law['document'].get('باب'),
                "score": law['score']
            }
            for law in relevant_laws
        ]
        
        return jsonify(result)
    
    except Exception as e:
        print(f"Error in chat endpoint: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/search', methods=['POST'])
def search_laws():
    """Endpoint to search laws without LLM"""
    try:
        body = request.get_json()
        query = body.get('query', '')
        top_k = body.get('top_k', 5)
        
        if not query:
            return jsonify({"error": "No query provided"}), 400
        
        results = weighted_similarity_search(query, top_k=top_k)
        
        return jsonify({
            "query": query,
            "results": results
        })
    
    except Exception as e:
        print(f"Error in search endpoint: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "model_loaded": model is not None,
        "laws_loaded": data is not None,
        "embeddings_ready": doc_embeddings is not None
    })


def initialize():
    """Initialize model and data on startup"""
    load_model()
    load_laws()
    precompute_embeddings()


if __name__ == '__main__':
    initialize()
    print("\n✅ RAG Backend Server is ready!")
    print("📊 Endpoints:")
    print("   POST /api/chat   - Chat with RAG-enhanced LLM")
    print("   POST /api/search - Search laws only")
    print("   GET  /api/health - Health check")
    app.run(host='0.0.0.0', port=3000, debug=False)
