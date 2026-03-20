# ScholarAI

AI-powered scholarship matching from your resume. Upload your PDF resume and get a personalized, ranked list of scholarships you actually qualify for — with fit scores and match explanations powered by Llama 3.3 on Groq.

## How It Works

1. **Upload Resume** — drag and drop your PDF resume
2. **Review Profile** — AI extracts your info; answer 3-5 quick questions for anything it missed
3. **Get Matches** — semantic search + LLM scoring returns your top 15 scholarships with fit scores

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Python 3.11, FastAPI |
| LLM | Llama 3.3 70B via Groq API |
| Embeddings | `sentence-transformers/all-MiniLM-L6-v2` (local, free) |
| Vector DB | ChromaDB (persistent, file-based) |
| Hosting | Docker + Digital Ocean |

## Local Development

### Prerequisites
- Python 3.11+
- Node.js 20+
- [Groq API key](https://console.groq.com) (free tier available)

### Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and set your GROQ_API_KEY

# Start the server (first run embeds all scholarships — takes ~30s)
uvicorn main:app --reload --port 8000
```

API docs available at http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at http://localhost:3000

## Docker Deployment (Digital Ocean)

```bash
# 1. Copy and configure environment
cp backend/.env.example backend/.env
# Set GROQ_API_KEY in backend/.env

# 2. Build and start both services
docker-compose up --build -d

# 3. View logs
docker-compose logs -f
```

- Frontend: http://your-server:3000
- Backend API: http://your-server:8000
- API docs: http://your-server:8000/docs

### Digital Ocean Droplet Recommendations

- **Minimum**: 2 vCPU / 4 GB RAM ($24/mo) — works but tight
- **Recommended**: 2 vCPU / 8 GB RAM ($48/mo) — comfortable
- OS: Ubuntu 22.04 LTS
- Install Docker with: `curl -fsSL https://get.docker.com | sh`

## Scholarship Database

55 real scholarships covering:
- STEM, engineering, computer science, mathematics
- Healthcare, nursing, medicine
- Business, accounting, finance
- First-generation college students
- Minority scholarships (African American, Hispanic, Asian-American, Native American)
- Women in STEM
- LGBTQ+
- Military veterans and dependents
- Community service and leadership
- State-specific grants (Texas, California, New York, Florida)
- Need-based awards
- Graduate study fellowships

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resume/parse` | Upload PDF resume → returns extracted UserProfile |
| POST | `/api/scholarships/match` | UserProfile + follow-up answers → ranked ScholarshipMatch list |
| GET | `/health` | Health check |

## Project Structure

```
bofa_hackathon_2026/
├── backend/
│   ├── main.py                    # FastAPI app + startup
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .env.example
│   ├── models/
│   │   └── schemas.py             # Pydantic models
│   ├── routers/
│   │   ├── resume.py              # /api/resume endpoints
│   │   └── scholarships.py        # /api/scholarships endpoints
│   ├── services/
│   │   ├── llm_client.py          # Groq client wrapper
│   │   ├── resume_parser.py       # PDF text extraction + LLM parsing
│   │   ├── vector_store.py        # ChromaDB + sentence-transformers
│   │   └── scholarship_matcher.py # Matching pipeline
│   └── data/
│       └── scholarships.json      # Scholarship database (55 entries)
├── frontend/
│   ├── app/
│   │   ├── page.tsx               # Landing + upload
│   │   ├── profile/page.tsx       # Profile review + follow-up Qs
│   │   └── results/page.tsx       # Match results
│   ├── lib/
│   │   ├── api.ts                 # API client functions
│   │   └── types.ts               # TypeScript types
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```
