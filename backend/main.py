
from fastapi import FastAPI

from api.tasks import router as tasks_router


app = FastAPI(
    title="Mission Control API",
    description="AI-powered Multi-Agent Workspace",
    version="1.0.0"
)


# Register Tasks API
app.include_router(tasks_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to Mission Control!",
        "status": "Backend is running",
        "project": "Mission Control"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Mission Control",
        "backend": "online"
    }
