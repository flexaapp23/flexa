from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from typing import Generator
from .base import Base
from ..core.config import settings

# Use SQLite defaults for local dev (connect args for threads)
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Simple helper to create DB tables during development (Alembic is preferred for migrations)
def init_db():
    Base.metadata.create_all(bind=engine)


def get_db() -> Generator:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
