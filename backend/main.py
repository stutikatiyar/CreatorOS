
import logging

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    Request,
)

from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import text
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.config import settings
from app.database import get_db
from app.middleware.csrf import CSRFMiddleware
from app.routers.auth import router as auth_router


logger = logging.getLogger(__name__)


app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "AI-powered content creation "
        "and intelligence platform"
    ),
    version=settings.APP_VERSION,
)


# --------------------------------------------------
# CSRF Protection
# --------------------------------------------------

app.add_middleware(CSRFMiddleware)


# --------------------------------------------------
# CORS Configuration
#
# Register CORS after CSRF so that CORS becomes
# the outermost user middleware.
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_ORIGIN,
    ],
    allow_credentials=True,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS",
    ],
    allow_headers=[
        "Content-Type",
    ],
)


# --------------------------------------------------
# Global Request Validation Error Handler
# --------------------------------------------------

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError,
):
    errors = [
        {
            "loc": list(error["loc"]),
            "msg": error["msg"],
            "type": error["type"],
        }
        for error in exc.errors()
    ]

    return JSONResponse(
        status_code=422,
        content={
            "detail": errors,
        },
    )


# --------------------------------------------------
# Application Routers
# --------------------------------------------------

app.include_router(auth_router)


# --------------------------------------------------
# Root Endpoint
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "application": settings.APP_NAME,
        "message": "Welcome to CreatorOS API",
        "version": settings.APP_VERSION,
    }


# --------------------------------------------------
# Application Health Check
# --------------------------------------------------

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "creatoros-backend",
    }


# --------------------------------------------------
# Database Health Check
# --------------------------------------------------

@app.get("/api/health/db")
def database_health_check(
    db: Session = Depends(get_db),
):
    try:
        db.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "PostgreSQL",
            "connection": "successful",
        }

    except SQLAlchemyError:
        logger.exception(
            "Database health check failed"
        )

        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        )
