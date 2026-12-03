from datetime import datetime, timedelta, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.session import UserSession
from app.core.security import (
    generate_session_token,
    hash_session_token
)


SESSION_EXPIRY_DAYS = 7


def create_session(
    db: Session,
    user_id: UUID
) -> str:

    token = generate_session_token()

    token_hash = hash_session_token(token)

    expires_at = datetime.now(timezone.utc) + timedelta(
        days=SESSION_EXPIRY_DAYS
    )

    new_session = UserSession(
        user_id=user_id,
        token_hash=token_hash,
        expires_at=expires_at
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
    token: str
) -> UserSession | None:

    token_hash = hash_session_token(token)

    statement = select(UserSession).where(
        UserSession.token_hash == token_hash,
        UserSession.revoked_at.is_(None),
        UserSession.expires_at > datetime.now(timezone.utc)
    )

    return db.execute(statement).scalar_one_or_none()


def revoke_session(
    db: Session,
    token: str
) -> bool:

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