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


def ensure_fts(bind_engine) -> bool:
    """Tworzy i synchronizuje wirtualną tabelę SQLite FTS5 (trigram) dla szybkiego wyszukiwania."""
    if bind_engine.dialect.name != "sqlite":
        return False

    ddl_statements = (
        """
        CREATE VIRTUAL TABLE IF NOT EXISTS orders_fts USING fts5(
            order_id, client_name, email, phone, nip, address,
            tokenize='trigram'
        )
        """,
        """
        CREATE TRIGGER IF NOT EXISTS orders_fts_ai AFTER INSERT ON orders BEGIN
            INSERT INTO orders_fts(order_id, client_name, email, phone, nip, address)
            VALUES (
                new.id,
                coalesce(new.client_name, ''),
                coalesce(new.email, ''),
                coalesce(new.phone, ''),
                coalesce(new.nip, ''),
                coalesce(new.address, '')
            );
        END
        """,
        """
        CREATE TRIGGER IF NOT EXISTS orders_fts_ad AFTER DELETE ON orders BEGIN
            DELETE FROM orders_fts WHERE order_id = old.id;
        END
        """,
        """
        CREATE TRIGGER IF NOT EXISTS orders_fts_au AFTER UPDATE ON orders BEGIN
            DELETE FROM orders_fts WHERE order_id = old.id;
            INSERT INTO orders_fts(order_id, client_name, email, phone, nip, address)
            VALUES (
                new.id,
                coalesce(new.client_name, ''),
                coalesce(new.email, ''),
                coalesce(new.phone, ''),
                coalesce(new.nip, ''),
                coalesce(new.address, '')
            );
        END
        """,
    )

    try:
        with bind_engine.begin() as conn:
            for stmt in ddl_statements:
                conn.execute(text(stmt))

            orders_count = conn.execute(text("SELECT count(*) FROM orders")).scalar() or 0
            fts_count = conn.execute(text("SELECT count(*) FROM orders_fts")).scalar() or 0
            if orders_count != fts_count:
                conn.execute(text("DELETE FROM orders_fts"))
                conn.execute(
                    text(
                        """
                        INSERT INTO orders_fts(order_id, client_name, email, phone, nip, address)
                        SELECT
                            id,
                            coalesce(client_name, ''),
                            coalesce(email, ''),
                            coalesce(phone, ''),
                            coalesce(nip, ''),
                            coalesce(address, '')
                        FROM orders
                        """
                    )
                )
        return True
    except Exception as exc:
        logger.warning("Nie udało się zainicjalizować SQLite FTS5: %s", exc)
        return False


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
