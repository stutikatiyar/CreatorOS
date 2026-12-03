
import secrets
import unittest
import uuid

from datetime import datetime, timezone

import httpx

from sqlalchemy import select

from app.config import settings
from app.database import SessionLocal
from app.core.security import (
    verify_password,
    hash_session_token,
)
from app.models.user import User
from app.models.session import UserSession


class AuthenticationRegressionTests(unittest.TestCase):

    def setUp(self):
        """
        Prepare isolated credentials and an HTTP
        client for every authentication test.
        """

        if settings.APP_ENV not in {
            "development",
            "testing",
        }:
            self.fail(
                "Tests must not run against production."
            )

        self.db = SessionLocal()
        self.addCleanup(self.db.close)

        self.email = (
            f"auth-test-{uuid.uuid4().hex}"
            "@example.com"
        )

        self.password = secrets.token_urlsafe(24)

        self.registration_data = {
            "full_name": "Authentication Test User",
            "email": self.email,
            "password": self.password,
        }

        self.login_data = {
            "email": self.email,
            "password": self.password,
        }

        self.addCleanup(self.cleanup_test_user)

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
        Remove only the temporary test account.
        Its sessions are deleted through cascade.
        """

        self.db.rollback()

        statement = select(User).where(
            User.email == self.email
        )

        user = self.db.execute(
            statement
        ).scalar_one_or_none()

        if user is not None:
            self.db.delete(user)
            self.db.commit()

    def register_user(self):
        response = self.client.post(
            "/api/auth/register",
            json=self.registration_data,
        )

        self.assertEqual(response.status_code, 201)

        return response

    def login_user(self):
        response = self.client.post(
            "/api/auth/login",
            json=self.login_data,
        )

        self.assertEqual(response.status_code, 200)

        return response

    def test_registration(self):
        response = self.register_user()
        data = response.json()

        self.assertEqual(data["email"], self.email)
        self.assertTrue(data["is_active"])
        self.assertFalse(data["is_verified"])

        self.assertNotIn("password", data)
        self.assertNotIn("password_hash", data)

        self.assertNotIn(
            settings.SESSION_COOKIE_NAME,
            response.cookies,
        )

    def test_duplicate_registration(self):
        self.register_user()

        response = self.client.post(
            "/api/auth/register",
            json=self.registration_data,
        )

        self.assertEqual(response.status_code, 409)

        statement = select(User).where(
            User.email == self.email
        )

        users = self.db.execute(
            statement
        ).scalars().all()

        self.assertEqual(len(users), 1)

    def test_invalid_email(self):
        payload = {
            **self.registration_data,
            "email": "invalid-email",
        }

        response = self.client.post(
            "/api/auth/register",
            json=payload,
        )

        self.assertEqual(response.status_code, 422)

        self.assertNotIn(
            self.password,
            response.text,
        )

    def test_short_password(self):
        payload = {
            **self.registration_data,
            "password": "short",
        }

        response = self.client.post(
            "/api/auth/register",
            json=payload,
        )

        self.assertEqual(response.status_code, 422)

        for error in response.json()["detail"]:
            self.assertNotIn("input", error)

    def test_password_storage(self):
        self.register_user()

        statement = select(User).where(
            User.email == self.email
        )

        user = self.db.execute(
            statement
        ).scalar_one()

        self.assertNotEqual(
            user.password_hash,
            self.password,
        )

        self.assertTrue(
            user.password_hash.startswith(
                "$argon2id$"
            )
        )

        self.assertTrue(
            verify_password(
                self.password,
                user.password_hash,
            )
        )

    def test_wrong_password(self):
        self.register_user()

        response = self.client.post(
            "/api/auth/login",
            json={
                "email": self.email,
                "password": secrets.token_urlsafe(24),
            },
        )

        self.assertEqual(response.status_code, 401)

        self.assertEqual(
            response.json()["detail"],
            "Invalid email or password.",
        )

        self.assertNotIn(
            settings.SESSION_COOKIE_NAME,
            response.cookies,
        )

    def test_nonexistent_account(self):
        response = self.client.post(
            "/api/auth/login",
            json=self.login_data,
        )

        self.assertEqual(response.status_code, 401)

        self.assertEqual(
            response.json()["detail"],
            "Invalid email or password.",
        )

    def test_login_cookie_security(self):
        self.register_user()

        response = self.login_user()

        cookie = response.headers[
            "set-cookie"
        ].lower()

        self.assertIn("httponly", cookie)
        self.assertIn("samesite=lax", cookie)
        self.assertIn("path=/", cookie)

        expected_max_age = (
            settings.SESSION_EXPIRY_DAYS
            * 24
            * 60
            * 60
        )

        self.assertIn(
            f"max-age={expected_max_age}",
            cookie,
        )

        cookie_flags = {
            part.strip()
            for part in cookie.split(";")
        }

        self.assertEqual(
            "secure" in cookie_flags,
            settings.SESSION_COOKIE_SECURE,
        )

        self.assertEqual(
            response.headers.get("cache-control"),
            "no-store",
        )

        self.assertNotIn(
            "password_hash",
            response.json(),
        )

    def test_session_token_storage(self):
        self.register_user()
        response = self.login_user()

        token = response.cookies.get(
            settings.SESSION_COOKIE_NAME
        )

        self.assertIsNotNone(token)

        statement = select(UserSession).where(
            UserSession.token_hash
            == hash_session_token(token)
        )

        session = self.db.execute(
            statement
        ).scalar_one()

        self.assertNotEqual(
            session.token_hash,
            token,
        )

        self.assertEqual(
            len(session.token_hash),
            64,
        )

        remaining = (
            session.expires_at
            - datetime.now(timezone.utc)
        ).total_seconds()

        expected = (
            settings.SESSION_EXPIRY_DAYS
            * 24
            * 60
            * 60
        )

        self.assertAlmostEqual(
            remaining,
            expected,
            delta=10,
        )

        self.assertIsNone(session.revoked_at)

    def test_missing_cookie(self):
        response = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(response.status_code, 401)

        self.assertEqual(
            response.json()["detail"],
            "Authentication required.",
        )

    def test_invalid_cookie(self):
        self.client.cookies.set(
            settings.SESSION_COOKIE_NAME,
            secrets.token_urlsafe(32),
        )

        response = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(response.status_code, 401)

        self.assertEqual(
            response.json()["detail"],
            "Invalid or expired session.",
        )

    def test_authenticated_profile(self):
        registered = self.register_user()
        self.login_user()

        response = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(response.status_code, 200)

        self.assertEqual(
            response.json()["id"],
            registered.json()["id"],
        )

        self.assertEqual(
            response.headers.get("cache-control"),
            "no-store",
        )

        self.assertNotIn(
            "password_hash",
            response.json(),
        )

    def test_logout_and_token_reuse(self):
        self.register_user()

        login_response = self.login_user()

        old_token = login_response.cookies.get(
            settings.SESSION_COOKIE_NAME
        )

        response = self.client.post(
            "/api/auth/logout"
        )

        self.assertEqual(response.status_code, 200)

        self.assertNotIn(
            settings.SESSION_COOKIE_NAME,
            self.client.cookies,
        )

        response = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(response.status_code, 401)

        # Deliberately reuse the old token.
        self.client.cookies.set(
            settings.SESSION_COOKIE_NAME,
            old_token,
        )

        response = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(response.status_code, 401)

        self.assertEqual(
            response.json()["detail"],
            "Invalid or expired session.",
        )

        statement = select(UserSession).where(
            UserSession.token_hash
            == hash_session_token(old_token)
        )

        session = self.db.execute(
            statement
        ).scalar_one()

        self.assertIsNotNone(session.revoked_at)

    def test_repeated_logout(self):
        self.register_user()
        self.login_user()

        first = self.client.post(
            "/api/auth/logout"
        )

        second = self.client.post(
            "/api/auth/logout"
        )

        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 200)

    def test_trusted_cors_preflight(self):
        response = self.client.options(
            "/api/auth/login",
            headers={
                "Access-Control-Request-Method":
                    "POST",
                "Access-Control-Request-Headers":
                    "content-type",
            },
        )

        self.assertEqual(response.status_code, 200)

        self.assertEqual(
            response.headers.get(
                "access-control-allow-origin"
            ),
            settings.FRONTEND_ORIGIN,
        )

        self.assertEqual(
            response.headers.get(
                "access-control-allow-credentials"
            ),
            "true",
        )

    def test_untrusted_cors_preflight(self):
        response = self.client.options(
            "/api/auth/login",
            headers={
                "Origin":
                    "https://untrusted.example",
                "Access-Control-Request-Method":
                    "POST",
                "Access-Control-Request-Headers":
                    "content-type",
            },
        )

        self.assertEqual(response.status_code, 400)

        self.assertNotIn(
            "access-control-allow-origin",
            response.headers,
        )

    def test_csrf_untrusted_registration(self):
        response = self.client.post(
            "/api/auth/register",
            headers={
                "Origin":
                    "https://untrusted.example",
            },
            json=self.registration_data,
        )

        self.assertEqual(response.status_code, 403)

        self.assertEqual(
            response.json()["detail"],
            "CSRF validation failed.",
        )

        statement = select(User).where(
            User.email == self.email
        )

        user = self.db.execute(
            statement
        ).scalar_one_or_none()

        self.assertIsNone(user)

    def test_csrf_untrusted_logout(self):
        self.register_user()
        self.login_user()

        response = self.client.post(
            "/api/auth/logout",
            headers={
                "Origin":
                    "https://untrusted.example",
            },
        )

        self.assertEqual(response.status_code, 403)

        self.assertEqual(
            response.json()["detail"],
            "CSRF validation failed.",
        )

        # Rejected logout must not revoke the session.
        response = self.client.get(
            "/api/auth/me"
        )

        self.assertEqual(response.status_code, 200)

    def test_csrf_null_origin(self):
        response = self.client.post(
            "/api/auth/register",
            headers={"Origin": "null"},
            json=self.registration_data,
        )

        self.assertEqual(response.status_code, 403)

    def test_database_health(self):
        response = self.client.get(
            "/api/health/db"
        )

        self.assertEqual(response.status_code, 200)

        self.assertEqual(
            response.json()["status"],
            "healthy",
        )

        self.assertEqual(
            response.json()["connection"],
            "successful",
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
