import sqlite3

from pathlib import Path
from contextlib import contextmanager

DB_PATH = Path(__file__).with_name("agentsangam.db")


@contextmanager
def get_db():
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")

    try:
        yield connection
        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def init_db():

    with get_db() as db:

        db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                expires_at INTEGER NOT NULL,
                FOREIGN KEY(user_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE
            )
        """)

        db.execute("""
            CREATE INDEX IF NOT EXISTS session_user_index
            ON sessions(user_id)
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS analyses (
                analysis_id TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                repository_url TEXT NOT NULL,
                goal TEXT NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                findings INTEGER DEFAULT 0,
                events_json TEXT DEFAULT '[]',
                report_json TEXT,
                error TEXT,
                retry_count INTEGER NOT NULL DEFAULT 0,
                FOREIGN KEY(user_id)
                    REFERENCES users(id)
                    ON DELETE CASCADE
            )
        """)

        columns = {
            row["name"]
            for row in db.execute(
                "PRAGMA table_info(analyses)"
            ).fetchall()
        }

        if "retry_count" not in columns:

            db.execute("""
                ALTER TABLE analyses
                ADD COLUMN retry_count
                INTEGER NOT NULL DEFAULT 0
            """)

        db.execute("""
            CREATE INDEX IF NOT EXISTS analysis_user_index
            ON analyses(user_id, created_at)
        """)


init_db()