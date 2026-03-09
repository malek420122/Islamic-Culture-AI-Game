import sqlite3
import asyncio
from app.core.database import engine, init_db

async def test_database():
    print("Testing database connection...")
    
    # Initialize database
    await init_db()
    print("✅ Database initialized")
    
    # Test SQLite connection
    conn = sqlite3.connect('islamic_culture_game.db')
    cursor = conn.cursor()
    
    # Check tables
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = cursor.fetchall()
    print(f"✅ Tables found: {[table[0] for table in tables]}")
    
    # Check if users table exists and has structure
    cursor.execute("PRAGMA table_info(users)")
    columns = cursor.fetchall()
    print(f"✅ Users table columns: {[col[1] for col in columns]}")
    
    conn.close()
    
    # Test async engine
    async with engine.begin() as conn:
        print("✅ Async database connection successful")
    
    print("🎉 Database is working correctly!")

if __name__ == "__main__":
    asyncio.run(test_database())
