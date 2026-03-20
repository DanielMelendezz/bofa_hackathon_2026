from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from routers import resume, scholarships
from services.vector_store import init_vector_store

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Initializing vector store...")
    await init_vector_store()
    print("Vector store ready.")
    yield


app = FastAPI(
    title="ScholarAI API",
    description="AI-powered scholarship matching from your resume",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router, prefix="/api/resume", tags=["resume"])
app.include_router(scholarships.router, prefix="/api/scholarships", tags=["scholarships"])


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "ScholarAI"}
