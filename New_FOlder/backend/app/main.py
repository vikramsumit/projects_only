from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.core.config import get_settings
from app.db.session import init_models

settings = get_settings()

app = FastAPI(title="AI-First HCP CRM")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(router)


@app.on_event("startup")
async def on_startup() -> None:
    await init_models()


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
