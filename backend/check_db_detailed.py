import sqlite3

def check_users():
    conn = sqlite3.connect('islamic_culture_game.db')
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id, username, email, display_name, created_at FROM users;")
        users = cursor.fetchall()
        print(f"Total users: {len(users)}")
        for user in users:
            print(f"ID: {user[0]}")
            print(f"  Username: '{user[1]}'")
            print(f"  Email:    '{user[2]}'")
            print(f"  Display:  '{user[3]}'")
            print(f"  Created:  {user[4]}")
            print("-" * 20)
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    check_users()
