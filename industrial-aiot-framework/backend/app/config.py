from functools import lru_cache

from pydantic import EmailStr, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    postgres_host: str = "localhost"
    postgres_port: int = 5432
    postgres_db: str = "aiot"
    postgres_user: str = "aiot"
    postgres_password: SecretStr
    jwt_secret_key: SecretStr
    admin_email: EmailStr
    admin_password: SecretStr
    cookie_secure: bool = False
    allowed_origins: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]
    cv_api_url: str = "http://cv-api:8080"
    readings_keep_days: int = 7
    access_token_minutes: int = 15
    refresh_token_days: int = 7

    @model_validator(mode="after")
    def validate_secrets(self):
        if len(self.jwt_secret_key.get_secret_value()) < 32:
            raise ValueError("JWT_SECRET_KEY must contain at least 32 characters")
        if not 10 <= len(self.admin_password.get_secret_value()) <= 128:
            raise ValueError("ADMIN_PASSWORD must contain 10 to 128 characters")
        if not self.postgres_password.get_secret_value():
            raise ValueError("POSTGRES_PASSWORD must not be empty")
        if self.access_token_minutes < 1 or self.refresh_token_days < 1:
            raise ValueError("token lifetimes must be positive")
        return self

    @property
    def database_url(self) -> URL:
        return URL.create(
            "postgresql+asyncpg",
            username=self.postgres_user,
            password=self.postgres_password.get_secret_value(),
            host=self.postgres_host,
            port=self.postgres_port,
            database=self.postgres_db,
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
