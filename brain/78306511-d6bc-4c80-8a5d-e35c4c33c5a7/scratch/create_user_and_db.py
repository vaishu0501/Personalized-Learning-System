import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

try:
    # Connect to the default postgres database as the superuser
    conn = psycopg2.connect("postgresql://postgres:Vaishnav05%40@localhost:5434/postgres")
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = conn.cursor()

    # 1. Create user pls_user
    try:
        cursor.execute("CREATE USER pls_user WITH PASSWORD 'pls_pass';")
        print("User 'pls_user' created successfully.")
    except Exception as e:
        if "already exists" in str(e):
            print("User 'pls_user' already exists.")
        else:
            raise e

    # 2. Create database pls_db
    try:
        cursor.execute("CREATE DATABASE pls_db OWNER pls_user;")
        print("Database 'pls_db' created successfully.")
    except Exception as e:
        if "already exists" in str(e):
            print("Database 'pls_db' already exists.")
        else:
            raise e

    # 3. Grant privileges
    cursor.execute("GRANT ALL PRIVILEGES ON DATABASE pls_db TO pls_user;")
    print("All privileges on 'pls_db' granted to 'pls_user'.")

    cursor.close()
    conn.close()

except Exception as e:
    print("Error during DB creation/setup:", e)
