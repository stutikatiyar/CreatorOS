from fastapi import (
    APIRouter,
    Cookie,
    Depends,
    HTTPException,
    Response,
    status
)

from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User

from app.core.dependencies import (
    get_current_user,
    SESSION_COOKIE_NAME
)

from app.schemas.user import (
    UserRegister,
    UserLogin,
    UserResponse
)

from app.services.auth_service import (
    register_user,
    authenticate_user,
    EmailAlreadyExistsError,
    InvalidCredentialsError
)

from app.services.session_service import (
    create_session,
    revoke_session,
    SESSION_EXPIRY_DAYS
)


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    user_data: UserRegister,
    db: Session = Depends(get_db)
) -> UserResponse:

    try:
        user = register_user(
            db,
            user_data
        )

        return UserResponse.model_validate(user)

    except EmailAlreadyExistsError as exc:

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists."
        ) from exc


@router.post(
    "/login",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK
)
def login(
    login_data: UserLogin,
    response: Response,
    db: Session = Depends(get_db)
) -> UserResponse:

    try:
        user = authenticate_user(
            db,
            login_data
        )

    except InvalidCredentialsError as exc:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        ) from exc

    session_token = create_session(
        db,
        user.id
    )

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=session_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=SESSION_EXPIRY_DAYS * 24 * 60 * 60,
        path="/"
    )

    response.headers["Cache-Control"] = "no-store"

    return UserResponse.model_validate(user)


@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK
)
def get_me(
    response: Response,
    current_user: User = Depends(get_current_user)
) -> UserResponse:

    response.headers["Cache-Control"] = "no-store"

    return UserResponse.model_validate(current_user)


@router.post(
    "/logout",
    status_code=status.HTTP_200_OK
)
def logout(
    response: Response,
    session_token: str | None = Cookie(
        default=None,
        alias=SESSION_COOKIE_NAME
    ),
    db: Session = Depends(get_db)
):

    if session_token:
        revoke_session(
            db,
            session_token
        )

    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        path="/",
        httponly=True,
        secure=False,
        samesite="lax"
    )

    response.headers["Cache-Control"] = "no-store"

    return {
        "message": "Logged out successfully."
    }