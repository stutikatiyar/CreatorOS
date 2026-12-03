
from datetime import datetime, timedelta, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.models.session import UserSession
from app.core.security import (
    generate_session_token,
    hash_session_token,
)


# Temporary compatibility alias.
# The authentication router currently imports this constant.
# It will be removed after the router is updated in Step 24.3.
SESSION_EXPIRY_DAYS = settings.SESSION_EXPIRY_DAYS


def create_session(db: Session, user_id: UUID) -> str:
    """
    Create a new authentication session for a user.

    The raw session token is returned to the caller,
    while only its SHA-256 hash is stored in the database.
    """

    token = generate_session_token()

    token_hash = hash_session_token(token)

    expires_at = datetime.now(timezone.utc) + timedelta(
        days=settings.SESSION_EXPIRY_DAYS
    )

    new_session = UserSession(
        user_id=user_id,
        token_hash=token_hash,
        expires_at=expires_at,
    )

    try:
        db.add(new_session)
        db.commit()

    except Exception:
        db.rollback()
        raise

    return token


def get_valid_session(
    db: Session,
    token: str,
) -> UserSession | None:
    """
    Retrieve a session only if its token matches,
    it has not been revoked, and it has not expired.
    """

    token_hash = hash_session_token(token)

    statement = select(UserSession).where(
        UserSession.token_hash == token_hash,
        UserSession.revoked_at.is_(None),
        UserSession.expires_at > datetime.now(timezone.utc),
    )

    return db.execute(statement).scalar_one_or_none()


def revoke_session(db: Session, token: str) -> bool:
    """
    Revoke an active session to prevent future token reuse.
    """

    session = get_valid_session(db, token)

    if session is None:
        return False

    session.revoked_at = datetime.now(timezone.utc)

    try:
        db.commit()

    except Exception:
        db.rollback()
        raise

    return True
