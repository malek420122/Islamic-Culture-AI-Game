import sqlite3
import os

def test_database():
    print("Testing database connection...")
    
    db_path = 'islamic_culture_game.db'
    
    if os.path.exists(db_path):
        print(f"OK Database file exists: {db_path}")
        
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Check tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = cursor.fetchall()
        print(f"OK Tables found: {[table[0] for table in tables]}")
        
        # Check if users table exists
        if any('users' in table for table in tables):
            cursor.execute("PRAGMA table_info(users)")
            columns = cursor.fetchall()
            print(f"OK Users table columns: {[col[1] for col in columns]}")
            
            # Check if there are any users
            cursor.execute("SELECT COUNT(*) FROM users")
            user_count = cursor.fetchone()[0]
            print(f"OK Number of users in database: {user_count}")
        else:
            print("ERROR Users table not found")
        
        conn.close()
    else:
        print(f"ERROR Database file not found: {db_path}")
    
    print("Database test completed!")

if __name__ == "__main__":
    test_database()
