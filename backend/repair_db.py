import sqlite3
import os

DB_PATH = "fireflies.db"

def repair():
    if not os.path.exists(DB_PATH):
        print("Database not found. Nothing to repair.")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    try:
        # Check if meetings table exists
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='meetings';")
        if not cursor.fetchone():
            print("Meetings table not found.")
            return

        # Fix invalid source values
        cursor.execute("UPDATE meetings SET source = 'other' WHERE source NOT IN ('zoom', 'google_meet', 'teams', 'upload', 'other');")
        source_changes = cursor.rowcount
        
        # Fix invalid status values
        cursor.execute("UPDATE meetings SET status = 'ready' WHERE status NOT IN ('processing', 'ready', 'failed');")
        status_changes = cursor.rowcount

        conn.commit()
        print(f"Repaired {source_changes} invalid source values.")
        print(f"Repaired {status_changes} invalid status values.")
    except Exception as e:
        print(f"Error repairing database: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    repair()
