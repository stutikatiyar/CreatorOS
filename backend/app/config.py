from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL


ROOT_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):

    APP_NAME: str = "CreatorOS"
    APP_VERSION: str = "1.0.0"

    APP_ENV: Literal[
        "development",
        "testing",
        "production"
    ] = "development"

    POSTGRES_HOST: str = "localhost"
    POSTGRES_PORT: int = 5433
    POSTGRES_USER: str = "creatoros"
    POSTGRES_PASSWORD: str
    POSTGRES_DB: str = "creatoros_db"

    FRONTEND_ORIGIN: str = "http://localhost:8443"

    SESSION_EXPIRY_DAYS: int = Field(
        default=7,
        ge=1,
        le=30
    )

    SESSION_COOKIE_NAME: str = "creatoros_session"
    SESSION_COOKIE_SECURE: bool = False

    model_config = SettingsConfigDict(
        env_file=ROOT_DIR / ".env",
        extra="ignore"
    )

    @model_validator(mode="after")
    def validate_security_settings(self):

        if (
            self.APP_ENV == "production"
            and not self.SESSION_COOKIE_SECURE
        ):
            raise ValueError(
                "Secure cookies must be enabled in production."
            )

        return self

    @property
    def database_url(self) -> URL:

        return URL.create(
            drivername="postgresql+psycopg",
            username=self.POSTGRES_USER,
            password=self.POSTGRES_PASSWORD,
            host=self.POSTGRES_HOST,
            port=self.POSTGRES_PORT,
            database=self.POSTGRES_DB
        )


@lru_cache
def get_settings() -> Settings:

    return Settings()


settings = get_settings()