import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

try:
    conn = psycopg2.connect("postgresql://postgres:Vaishnav05%40@localhost:5434/postgres")
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = conn.cursor()
    cursor.execute('CREATE DATABASE "Project1";')
    print("Database 'Project1' created successfully!")
    cursor.close()
    conn.close()
except Exception as e:
    print("Error:", e)
