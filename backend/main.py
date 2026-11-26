from contextlib import asynccontextmanager
import logging
import os
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from .database import engine, ensure_indexes, ensure_fts
from . import models, api

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        models.Base.metadata.create_all(bind=engine)
        ensure_indexes(engine)
        ensure_fts(engine)
    except Exception as exc:
        logger.warning("[MAIN WARNING] Blad podczas inicjalizacji bazy/indeksow: %s", exc)
    yield


app = FastAPI(title="Sales Archive", lifespan=lifespan)

app.add_middleware(GZipMiddleware, minimum_size=500)


@app.middleware("http")
async def add_cache_headers(request: Request, call_next):
    response = await call_next(request)
    if request.method == "GET" and response.status_code == 200:
        path = request.url.path
        if path.startswith("/libs/") or path == "/logo.png":
            response.headers.setdefault("Cache-Control", "public, max-age=31536000, immutable")
        elif path in ("/app.compiled.js", "/styles.css"):
            response.headers.setdefault("Cache-Control", "public, max-age=86400")
        elif path in ("/", "/index.html"):
            response.headers.setdefault("Cache-Control", "no-cache")
    return response


app.include_router(api.router)

allowed_origins_raw = os.getenv("ALLOWED_ORIGINS", "http://localhost:8001,http://127.0.0.1:8001")
allowed_origins = [o.strip() for o in allowed_origins_raw.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


# Absolute path for static files (Frontend)
STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")
app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
