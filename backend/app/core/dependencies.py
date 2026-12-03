from fastapi import Cookie, Depends, HTTPException, status

from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.services.session_service import get_valid_session


SESSION_COOKIE_NAME = "creatoros_session"


def get_current_user(
    session_token: str | None = Cookie(
        default=None,
        alias=SESSION_COOKIE_NAME
    ),
    db: Session = Depends(get_db)
) -> User:

    if not session_token:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required."
        )

    user_session = get_valid_session(
        db,
        session_token
    )

    if user_session is None:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session."
        )

    user = db.get(
        User,
        user_session.user_id
    )

    if user is None or not user.is_active:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or inactive account."
        )

    return user