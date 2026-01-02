import os

class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./dev.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-me")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    DEBUG: bool = os.getenv("DEBUG", "True").lower() in ("1", "true", "yes")
    SYSTEM_TOKEN: str = os.getenv("SYSTEM_TOKEN", "dev-system-token")


settings = Settings()
