from contextlib import asynccontextmanager

import sentry_sdk
from fastapi import FastAPI
from fastapi.routing import APIRoute
from fastapi.staticfiles import StaticFiles
from starlette.middleware.cors import CORSMiddleware
from starlette.responses import FileResponse

from app.core.main import api_router
from app.mover.main import api_router as mover_router
from app.core.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    from app.core.scheduler import scheduler
    scheduler.start()
    yield
    scheduler.shutdown()


def custom_generate_unique_id(route: APIRoute) -> str:
    return f"{route.tags[0]}-{route.name}"


if settings.SENTRY_DSN and settings.ENVIRONMENT != "local":
    sentry_sdk.init(dsn=str(settings.SENTRY_DSN), enable_tracing=True)

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    generate_unique_id_function=custom_generate_unique_id,
    lifespan=lifespan,
)

# Set all CORS enabled origins
if settings.all_cors_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.all_cors_origins,
        # allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(api_router, prefix=settings.API_V1_STR)
app.include_router(mover_router, prefix=settings.API_V1_STR)

# Mount static files directory for frontend
try:
    app.mount("/static", StaticFiles(directory="static"), name="static")
except RuntimeError:
    # Static directory doesn't exist, will be created when frontend is built
    pass


@app.get("/", tags=['index'])
async def index():
    """Serve the frontend application."""
    try:
        response = FileResponse("static/index.html")
        # response.headers["Access-Control-Allow-Origin"] = "*"  # Or specify your domain
        return response
    except FileNotFoundError:
        # Frontend hasn't been built yet
        return {"message": "Frontend not built. Please build the frontend first."}
