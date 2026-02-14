import sqlite3

def reset_db():
    conn = sqlite3.connect('islamic_culture_game.db')
    cursor = conn.cursor()
    try:
        # Delete all users to allow fresh start
        cursor.execute("DELETE FROM users;")
        conn.commit()
        print("Successfully reset the 'users' table.")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    reset_db()
