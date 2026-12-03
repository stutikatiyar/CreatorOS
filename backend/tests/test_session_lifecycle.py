
import secrets
import unittest
import uuid

from datetime import datetime, timedelta, timezone

import httpx

from sqlalchemy import select

from app.config import settings
from app.database import SessionLocal
from app.core.security import (
    hash_password,
    hash_session_token,
)
from app.models.user import User
from app.models.session import UserSession
from app.services.session_service import (
    create_session,
    get_valid_session,
    revoke_session,
)


class SessionLifecycleTests(unittest.TestCase):

    def setUp(self):
        """
        Create an isolated temporary user and
        HTTP client for every test.
        """

        if settings.APP_ENV not in {
            "development",
            "testing",
        }:
            self.fail(
                "Integration tests must not run "
                "against a production environment."
            )

        self.db = SessionLocal()
        self.addCleanup(self.db.close)

        self.user_id = uuid.uuid4()

        self.email = (
            f"session-test-{self.user_id.hex}"
            "@example.com"
        )

        self.password = secrets.token_urlsafe(24)

        self.addCleanup(self.cleanup_test_user)

        user = User(
            id=self.user_id,
            full_name="Temporary Session Test User",
            email=self.email,
            password_hash=hash_password(
                self.password
            ),
            is_active=True,
            is_verified=False,
        )

        self.db.add(user)
        self.db.commit()

        self.client = httpx.Client(
            base_url="http://127.0.0.1:8000",
            headers={
                "Origin": settings.FRONTEND_ORIGIN,
            },
            timeout=10.0,
        )

        self.addCleanup(self.client.close)

    def cleanup_test_user(self):
        """
        Delete only the temporary test user.

        Associated sessions are removed through
        the database's ON DELETE CASCADE rule.
        """

        self.db.rollback()

        user = self.db.get(
            User,
            self.user_id,
        )

        if user is not None:
            self.db.delete(user)
            self.db.commit()

    def create_test_session(self):
        """
        Create a session and attach its raw token
        to the test HTTP client's cookie jar.
        """

        token = create_session(
            self.db,
            self.user_id,
        )

        self.client.cookies.set(
            settings.SESSION_COOKIE_NAME,
            token,
        )

        return token

    def get_session_record(self, token):
        """
        Retrieve a session directly from PostgreSQL,
        regardless of its current validity.
        """

        statement = select(UserSession).where(
            UserSession.token_hash
            == hash_session_token(token)
        )

        return self.db.execute(
            statement
        ).scalar_one()

    def test_valid_session(self):
        token = self.create_test_session()

        session = get_valid_session(
            self.db,
            token,
        )

        self.assertIsNotNone(session)

        response = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(
            response.status_code,
            200,
        )

        self.assertEqual(
            response.json()["id"],
            str(self.user_id),
        )

    def test_expired_session(self):
        token = self.create_test_session()

        session = self.get_session_record(token)

        session.expires_at = (
            datetime.now(timezone.utc)
            - timedelta(seconds=60)
        )

        self.db.commit()

        self.assertIsNone(
            get_valid_session(
                self.db,
                token,
            )
        )

        response = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(
            response.status_code,
            401,
        )

        self.assertEqual(
            response.json()["detail"],
            "Invalid or expired session.",
        )

    def test_inactive_account(self):
        token = self.create_test_session()

        before = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(
            before.status_code,
            200,
        )

        user = self.db.get(
            User,
            self.user_id,
        )

        user.is_active = False
        self.db.commit()

        # The session itself is still valid.
        self.assertIsNotNone(
            get_valid_session(
                self.db,
                token,
            )
        )

        # But the account must be denied access.
        response = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(
            response.status_code,
            401,
        )

        self.assertEqual(
            response.json()["detail"],
            "Invalid or inactive account.",
        )

    def test_inactive_account_login(self):
        user = self.db.get(
            User,
            self.user_id,
        )

        user.is_active = False
        self.db.commit()

        response = self.client.post(
            "/api/auth/login",
            json={
                "email": self.email,
                "password": self.password,
            },
        )

        self.assertEqual(
            response.status_code,
            401,
        )

        self.assertEqual(
            response.json()["detail"],
            "Invalid email or password.",
        )

        self.assertNotIn(
            settings.SESSION_COOKIE_NAME,
            response.cookies,
        )

        statement = select(UserSession).where(
            UserSession.user_id == self.user_id
        )

        sessions = self.db.execute(
            statement
        ).scalars().all()

        self.assertEqual(len(sessions), 0)

    def test_revoked_session(self):
        token = self.create_test_session()

        self.assertTrue(
            revoke_session(
                self.db,
                token,
            )
        )

        self.assertIsNone(
            get_valid_session(
                self.db,
                token,
            )
        )

        response = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(
            response.status_code,
            401,
        )

        self.assertEqual(
            response.json()["detail"],
            "Invalid or expired session.",
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
