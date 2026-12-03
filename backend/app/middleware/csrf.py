
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.config import settings


SAFE_METHODS = frozenset({
    "GET",
    "HEAD",
    "OPTIONS",
})


class CSRFMiddleware(BaseHTTPMiddleware):
    """
    Protect state-changing requests through origin validation.

    Development permits requests without an Origin header
    for local API testing.

    Production requires an explicitly trusted origin.
    """

    async def dispatch(self, request: Request, call_next):

        # Read-only requests and CORS preflight requests
        # do not require CSRF origin validation.
        if request.method.upper() in SAFE_METHODS:
            return await call_next(request)

        origin = request.headers.get("origin")

        trusted_origins = {
            settings.FRONTEND_ORIGIN,
        }

        # Permit the local Swagger UI during development.
        if settings.APP_ENV == "development":
            trusted_origins.add(
                "http://localhost:8000"
            )

            trusted_origins.add(
                "http://127.0.0.1:8000"
            )

        # Permit local non-browser API testing.
        if (
            origin is None
            and settings.APP_ENV in {
                "development",
                "testing",
            }
        ):
            return await call_next(request)

        # Reject missing or untrusted origins.
        if origin not in trusted_origins:
            return JSONResponse(
                status_code=403,
                content={
                    "detail": "CSRF validation failed."
                },
                headers={
                    "Cache-Control": "no-store"
                },
            )

        return await call_next(request)
