import sqlite3
conn = sqlite3.connect('dev.db')
cur = conn.cursor()
cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
print('tables:', [row[0] for row in cur.fetchall()])
