import os
import json
import chromadb
from sentence_transformers import SentenceTransformer

_client: chromadb.PersistentClient | None = None
_collection: chromadb.Collection | None = None
_embedder: SentenceTransformer | None = None


def get_embedder() -> SentenceTransformer:
    global _embedder
    if _embedder is None:
        print("Loading sentence-transformers model (first run may take ~30s)...")
        _embedder = SentenceTransformer("all-MiniLM-L6-v2")
    return _embedder


def get_collection() -> chromadb.Collection:
    global _client, _collection
    if _collection is None:
        db_path = os.getenv("CHROMA_DB_PATH", "./chroma_db")
        _client = chromadb.PersistentClient(path=db_path)
        _collection = _client.get_or_create_collection(
            name="scholarships",
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


async def init_vector_store():
    """Embed all scholarships into ChromaDB on startup (skips if already populated)."""
    collection = get_collection()
    embedder = get_embedder()

    if collection.count() > 0:
        print(f"Vector store ready: {collection.count()} scholarships indexed.")
        return

    data_path = os.getenv("SCHOLARSHIPS_PATH", "./data/scholarships.json")
    with open(data_path, "r", encoding="utf-8") as f:
        scholarships = json.load(f)

    print(f"Embedding {len(scholarships)} scholarships for the first time...")

    texts, ids, metadatas = [], [], []
    for s in scholarships:
        text = (
            f"{s['name']} by {s['organization']}. "
            f"{s['description']} "
            f"Requirements: {' '.join(s['requirements'])}. "
            f"Tags: {' '.join(s['tags'])}."
        )
        texts.append(text)
        ids.append(s["id"])
        metadatas.append(
            {
                "name": s["name"],
                "organization": s["organization"],
                "amount": s["amount"],
                "deadline": s["deadline"],
                "url": s["url"],
                "tags": json.dumps(s["tags"]),
                "requirements": json.dumps(s["requirements"]),
                "description": s["description"],
            }
        )

    embeddings = embedder.encode(texts, show_progress_bar=True).tolist()
    collection.add(embeddings=embeddings, documents=texts, ids=ids, metadatas=metadatas)
    print(f"Done. {len(scholarships)} scholarships indexed.")


def search_scholarships(profile_text: str, n_results: int = 25) -> list[dict]:
    """Embed a profile description and return the top matching scholarships."""
    collection = get_collection()
    embedder = get_embedder()

    embedding = embedder.encode([profile_text])[0].tolist()
    results = collection.query(query_embeddings=[embedding], n_results=n_results)

    scholarships = []
    for i, doc_id in enumerate(results["ids"][0]):
        meta = results["metadatas"][0][i]
        scholarships.append(
            {
                "id": doc_id,
                "name": meta["name"],
                "organization": meta["organization"],
                "amount": meta["amount"],
                "deadline": meta["deadline"],
                "url": meta["url"],
                "tags": json.loads(meta["tags"]),
                "requirements": json.loads(meta["requirements"]),
                "description": meta["description"],
            }
        )
    return scholarships
