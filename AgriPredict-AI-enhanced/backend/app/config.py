import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg://agripredict_user:CHANGE_ME@localhost:5432/agripredict"
    CORS_ORIGINS: str = "http://localhost:5173"
    DATA_MODE: str = "synthetic"
    MODEL_DIR: str = "saved_models"
    DATA_DIR: str = "data"
    RANDOM_SEED: int = 42

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
