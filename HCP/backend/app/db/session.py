from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Any

from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings


settings = get_settings()
IS_ASYNC_DATABASE = any(driver in settings.database_url for driver in ["+asyncmy", "+asyncpg", "+aiosqlite"])

if IS_ASYNC_DATABASE:
    engine = create_async_engine(settings.database_url, echo=False, future=True)
    AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)
    SyncSessionLocal = None
else:
    engine = create_engine(settings.database_url, echo=False, future=True)
    AsyncSessionLocal = None
    SyncSessionLocal = sessionmaker(engine, expire_on_commit=False)


class SyncSessionAdapter:
    def __init__(self, session: Session):
        self.session = session

    async def execute(self, *args: Any, **kwargs: Any) -> Any:
        return self.session.execute(*args, **kwargs)

    async def get(self, *args: Any, **kwargs: Any) -> Any:
        return self.session.get(*args, **kwargs)

    def add(self, *args: Any, **kwargs: Any) -> None:
        self.session.add(*args, **kwargs)

    def add_all(self, *args: Any, **kwargs: Any) -> None:
        self.session.add_all(*args, **kwargs)

    async def flush(self) -> None:
        self.session.flush()

    async def commit(self) -> None:
        self.session.commit()

    async def refresh(self, *args: Any, **kwargs: Any) -> None:
        self.session.refresh(*args, **kwargs)

    async def close(self) -> None:
        self.session.close()


async def init_models() -> None:
    from app.models import Base

    if IS_ASYNC_DATABASE:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    else:
        Base.metadata.create_all(bind=engine)


@asynccontextmanager
async def session_context() -> AsyncGenerator[AsyncSession | SyncSessionAdapter, None]:
    if IS_ASYNC_DATABASE:
        assert AsyncSessionLocal is not None
        async with AsyncSessionLocal() as session:
            yield session
    else:
        assert SyncSessionLocal is not None
        session = SyncSessionLocal()
        try:
            yield SyncSessionAdapter(session)
        finally:
            session.close()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with session_context() as session:
        yield session
