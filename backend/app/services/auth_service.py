from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserRegister, UserLogin
from app.core.security import hash_password, verify_password


class EmailAlreadyExistsError(Exception):
    pass


class InvalidCredentialsError(Exception):
    pass


DUMMY_PASSWORD_HASH = hash_password(
    "creatoros-dummy-password-not-for-login"
)


def get_user_by_email(
    db: Session,
    email: str
) -> User | None:

    statement = select(User).where(
        User.email == email
    )

    return db.execute(statement).scalar_one_or_none()


def register_user(
    db: Session,
    user_data: UserRegister
) -> User:

    existing_user = get_user_by_email(
        db,
        user_data.email
    )

    if existing_user is not None:
        raise EmailAlreadyExistsError(
            "An account with this email already exists."
        )

    hashed_password = hash_password(
        user_data.password
    )

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        password_hash=hashed_password,
        is_active=True,
        is_verified=False
    )

    try:
        db.add(new_user)
        db.commit()

    except IntegrityError as exc:

        db.rollback()

        constraint_name = getattr(
            getattr(exc.orig, "diag", None),
            "constraint_name",
            None
        )

        if constraint_name == "ix_users_email":
            raise EmailAlreadyExistsError(
                "An account with this email already exists."
            ) from exc

        raise

    except Exception:

        db.rollback()
        raise

    db.refresh(new_user)

    return new_user


def authenticate_user(
    db: Session,
    login_data: UserLogin
) -> User:

    user = get_user_by_email(
        db,
        login_data.email
    )

    if user is None:

        verify_password(
            login_data.password,
            DUMMY_PASSWORD_HASH
        )

        raise InvalidCredentialsError(
            "Invalid email or password."
        )

    password_valid = verify_password(
        login_data.password,
        user.password_hash
    )

    if not password_valid or not user.is_active:

        raise InvalidCredentialsError(
            "Invalid email or password."
        )

    return user