import logging
import os
from typing import List, Dict, Any
from app.config import settings
from sqlalchemy.orm import Session
from app.models.meeting import Meeting
from app.models.transcript import TranscriptEntry

logger = logging.getLogger(__name__)

# We'll initialize these lazily to avoid slowing down startup if not used
_chroma_client = None
_collection = None
_embedding_model = None

def get_chroma_collection():
    global _chroma_client, _collection, _embedding_model
    if _collection is None:
        try:
            import chromadb
            from sentence_transformers import SentenceTransformer
            
            # Local persisted ChromaDB
            db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "chroma_db")
            _chroma_client = chromadb.PersistentClient(path=db_path)
            
            # Initialize embedding model (cpu by default)
            _embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
            
            _collection = _chroma_client.get_or_create_collection(name="meetings")
        except ImportError:
            logger.warning("ChromaDB or SentenceTransformers not installed. Semantic search disabled.")
            return None, None
    return _collection, _embedding_model


class SearchService:
    def index_meeting(self, meeting_id: int, title: str, transcript_entries: List[TranscriptEntry]):
        """
        Embeds and indexes a meeting's transcript into ChromaDB.
        """
        collection, model = get_chroma_collection()
        if not collection or not model:
            return

        documents = []
        metadatas = []
        ids = []

        # Index the title
        documents.append(title)
        metadatas.append({"meeting_id": meeting_id, "type": "title", "speaker": ""})
        ids.append(f"{meeting_id}_title")

        # Chunk the transcript for better retrieval
        # A simple approach: index every 5 entries as a chunk
        chunk_size = 5
        for i in range(0, len(transcript_entries), chunk_size):
            chunk = transcript_entries[i:i+chunk_size]
            text = " ".join([f"{e.speaker_name}: {e.text}" for e in chunk])
            documents.append(text)
            metadatas.append({
                "meeting_id": meeting_id, 
                "type": "transcript", 
                "speaker": chunk[0].speaker_name if chunk else ""
            })
            ids.append(f"{meeting_id}_chunk_{i}")

        if documents:
            embeddings = model.encode(documents).tolist()
            collection.upsert(
                documents=documents,
                embeddings=embeddings,
                metadatas=metadatas,
                ids=ids
            )
            logger.info(f"Indexed meeting {meeting_id} with {len(documents)} chunks.")

    def semantic_search(self, query: str, limit: int = 10) -> List[Dict[str, Any]]:
        """
        Searches ChromaDB for the query.
        """
        collection, model = get_chroma_collection()
        if not collection or not model:
            return []

        query_embedding = model.encode([query]).tolist()
        
        results = collection.query(
            query_embeddings=query_embedding,
            n_results=limit,
            include=['documents', 'metadatas', 'distances']
        )
        
        formatted_results = []
        if results['ids'] and len(results['ids']) > 0:
            for idx, doc_id in enumerate(results['ids'][0]):
                meta = results['metadatas'][0][idx]
                formatted_results.append({
                    "meeting_id": meta['meeting_id'],
                    "type": meta['type'],
                    "speaker": meta.get('speaker', ''),
                    "text": results['documents'][0][idx],
                    "score": 1.0 - results['distances'][0][idx]  # approx cosine similarity
                })
                
        return formatted_results

search_service = SearchService()
