import asyncio
import logging
from app.rag.llm import generate
from app.ingestion.embedder import embed_query

logging.basicConfig(level=logging.INFO)

async def test():
    print("Testing local Ollama embeddings...")
    try:
        vec = embed_query("Hello world")
        print(f"Success! Vector length: {len(vec)}")
    except Exception as e:
        print(f"Embedding failed: {e}")

    print("\nTesting local Ollama LLM...")
    try:
        res = generate([{"role": "user", "content": "Say hello in one word"}])
        print(f"Success! Response: {res}")
    except Exception as e:
        print(f"LLM failed: {e}")

if __name__ == "__main__":
    asyncio.run(test())
