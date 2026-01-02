from app.db.session import init_db, engine

print('Calling init_db...')
init_db()
with engine.connect() as conn:
    res = conn.execute("SELECT name FROM sqlite_master WHERE type='table'")
    print('tables:', [row[0] for row in res.fetchall()])
