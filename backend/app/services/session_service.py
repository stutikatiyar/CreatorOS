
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


def create_session(
    db: Session,
    user_id: UUID,
) -> str:
    """
    Create a new authentication session.

    Return the raw session token while storing
    only its SHA-256 hash in the database.
    """

    token = generate_session_token()
    token_hash = hash_session_token(token)

    expires_at = datetime.now(
        timezone.utc
    ) + timedelta(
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
    Retrieve a session only when its token matches,
    it has not expired, and it has not been revoked.
    """

    token_hash = hash_session_token(token)

    statement = select(UserSession).where(
        UserSession.token_hash == token_hash,
        UserSession.revoked_at.is_(None),
        UserSession.expires_at > datetime.now(
            timezone.utc
        ),
    )

    return db.execute(
        statement
    ).scalar_one_or_none()


def revoke_session(
    db: Session,
    token: str,
) -> bool:
    """
    Revoke an active authentication session.
    """

    session = get_valid_session(db, token)

    if session is None:
        return False

    session.revoked_at = datetime.now(
        timezone.utc
    )

    try:
        db.commit()

    except Exception:
        db.rollback()
        raise

    return True
