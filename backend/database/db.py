
import sqlite3
from pathlib import Path
import json

DATABASE_PATH = (
    Path(__file__).resolve().parent / "mission_control.db"
)


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                task TEXT NOT NULL,
                status TEXT NOT NULL,
                quality_score REAL,
                result_json TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                priority TEXT DEFAULT 'Medium',
                deadline TEXT,
                progress_json TEXT
            )
        """)

        # Safely add new columns to an existing database
        cursor.execute("PRAGMA table_info(tasks)")
        columns = [row["name"] for row in cursor.fetchall()]

        if "progress_json" not in columns:
            cursor.execute("""
                ALTER TABLE tasks
                ADD COLUMN progress_json TEXT
            """)

        if "priority" not in columns:
            cursor.execute("""
                ALTER TABLE tasks
                ADD COLUMN priority TEXT DEFAULT 'Medium'
            """)

        if "deadline" not in columns:
            cursor.execute("""
                ALTER TABLE tasks
                ADD COLUMN deadline TEXT
            """)

        connection.commit()

    finally:
        connection.close()


def create_task_record(task, priority="Medium", deadline=None):
    connection = get_connection()

    initial_progress = {
        "current_agent": "Planner Agent",
        "completed_agents": [],
        "total_agents": 4,
        "progress_percent": 0
    }

    try:
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO tasks (
                task,
                status,
                priority,
                deadline,
                progress_json
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            task,
            "running",
            priority,
            deadline,
            json.dumps(initial_progress)
        ))

        connection.commit()

        return cursor.lastrowid

    finally:
        connection.close()


def update_task_progress(task_id, progress):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE tasks
            SET progress_json = ?
            WHERE id = ?
        """, (
            json.dumps(progress),
            task_id
        ))

        connection.commit()

    finally:
        connection.close()


def complete_task(task_id, quality_score, result):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE tasks
            SET status = ?,
                quality_score = ?,
                result_json = ?,
                progress_json = ?
            WHERE id = ?
        """, (
            "completed",
            quality_score,
            json.dumps(result),
            json.dumps({
                "current_agent": "Completed",
                "completed_agents": [
                    "Planner Agent",
                    "Researcher Agent",
                    "Writer Agent",
                    "Verifier Agent"
                ],
                "total_agents": 4,
                "progress_percent": 100
            }),
            task_id
        ))

        connection.commit()

    finally:
        connection.close()


def fail_task(task_id, error_message):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE tasks
            SET status = ?,
                progress_json = ?
            WHERE id = ?
        """, (
            "failed",
            json.dumps({
                "current_agent": "Failed",
                "error": error_message,
                "progress_percent": 0
            }),
            task_id
        ))

        connection.commit()

    finally:
        connection.close()


# Keep the original function for compatibility
def save_task(
    task,
    status,
    quality_score,
    result,
    priority="Medium",
    deadline=None
):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO tasks (
                task,
                status,
                quality_score,
                result_json,
                priority,
                deadline
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            task,
            status,
            quality_score,
            json.dumps(result),
            priority,
            deadline
        ))

        connection.commit()

        return cursor.lastrowid

    finally:
        connection.close()
