from sqlalchemy import create_engine, event, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from pathlib import Path
import logging
import os
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_SQLITE_PATH = BASE_DIR / "sales.db"
DEFAULT_SQLITE_URL = f"sqlite:///{DEFAULT_SQLITE_PATH.as_posix()}"

raw_db_url = os.getenv("DATABASE_URL", "").strip()

if not raw_db_url:
    target_url = DEFAULT_SQLITE_URL
elif raw_db_url.startswith("postgres://"):
    target_url = raw_db_url.replace("postgres://", "postgresql://", 1)
else:
    target_url = raw_db_url


def create_db_engine(url: str):
    if url.startswith("sqlite"):
        eng = create_engine(url, connect_args={"check_same_thread": False})

        @event.listens_for(eng, "connect")
        def _set_sqlite_pragmas(dbapi_connection, connection_record):
            try:
                cursor = dbapi_connection.cursor()
                cursor.execute("PRAGMA temp_store=MEMORY")
                cursor.execute("PRAGMA cache_size=-32000")
                cursor.close()
            except Exception as exc:
                logger.warning("Nie udało się ustawić PRAGMA dla SQLite: %s", exc)

        return eng

    return create_engine(
        url,
        connect_args={"connect_timeout": 5},
        pool_pre_ping=True,
        pool_recycle=300,
        pool_size=5,
        max_overflow=10,
        pool_timeout=30,
    )


engine = None

if not target_url.startswith("sqlite"):
    try:
        candidate_engine = create_db_engine(target_url)
        with candidate_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        engine = candidate_engine
        print("[DATABASE] Polaczono pomyslnie z baza PostgreSQL!")
    except Exception as err:
        print(f"[DATABASE WARNING] Blad polaczenia z PostgreSQL ({err}).")
        print(f"[DATABASE INFO] Bezpieczne przelaczenie na baze lokalna SQLite: {DEFAULT_SQLITE_PATH}")
        engine = create_db_engine(DEFAULT_SQLITE_URL)
else:
    engine = create_db_engine(target_url)
    print(f"[DATABASE INFO] Uruchomiono baze SQLite: {target_url}")

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

INDEX_STATEMENTS = (
    "CREATE INDEX IF NOT EXISTS ix_orders_date_desc ON orders (date DESC)",
    "CREATE INDEX IF NOT EXISTS ix_orders_source ON orders (source)",
    "CREATE INDEX IF NOT EXISTS ix_orders_source_date_desc ON orders (source, date DESC)",
    "CREATE INDEX IF NOT EXISTS ix_items_order_id ON items (order_id)",
    "CREATE INDEX IF NOT EXISTS ix_items_name ON items (name)",
)


def ensure_indexes(bind_engine):
    """Tworzy brakujące indeksy w sposób idempotentny dla SQLite i PostgreSQL."""
    for stmt in INDEX_STATEMENTS:
        try:
            with bind_engine.begin() as conn:
                conn.execute(text(stmt))
        except Exception as exc:
            logger.warning("Nie udało się utworzyć indeksu (%s): %s", stmt, exc)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
