import psycopg2
import pandas as pd
import os
from dotenv import load_dotenv

load_dotenv()

def get_database_connection():
    """Get a database connection"""
    try:
        connection = psycopg2.connect(
            host=os.getenv('DB_HOST', 'postgres'),
            database=os.getenv('DB_NAME', 'nhl_data'),
            user=os.getenv('DB_USER', 'nhl_user'),
            password=os.getenv('DB_PASSWORD', 'nhl_password'),
            port=os.getenv('DB_PORT', '5432')
        )
        return connection
    except Exception as e:
        print(f"Error connecting to database: {e}")
        raise e

def execute_query(query: str, params: tuple = None) -> pd.DataFrame:
    """Execute a query and return results as a pandas DataFrame"""
    try:
        connection = get_database_connection()
        df = pd.read_sql(query, connection, params=params)
        connection.close()
        return df
    except Exception as e:
        print(f"Error executing query: {e}")
        raise e

def test_connection():
    """Test database connection"""
    try:
        connection = get_database_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT version();")
        version = cursor.fetchone()
        cursor.close()
        connection.close()
        return True, version[0]
    except Exception as e:
        return False, str(e)
