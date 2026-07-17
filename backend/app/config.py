"""
Application configuration using Pydantic Settings.
Reads values from the .env file automatically.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    database_url: str = "sqlite:///./fireflies.db"
    groq_api_key: str = ""
    allowed_origins: str = "http://localhost:3000"
    app_env: str = "development"
    app_version: str = "1.0.0"

    @property
    def origins_list(self) -> list[str]:
        """Parse comma-separated allowed origins into a list."""
        return [o.strip() for o in self.allowed_origins.split(",")]


# Singleton settings instance used throughout the app
settings = Settings()
