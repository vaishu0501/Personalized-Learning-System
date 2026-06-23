import os
from datetime import timedelta
from dotenv import load_dotenv

# Load .env from the project root (parent of backend/)
load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.env'))

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "change-this-in-production")
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "postgresql://pls_user:pls_pass@localhost:5434/pls_db"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "jwt-secret-change-this")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
    JWT_IDENTITY_CLAIM = "identity"
    BCRYPT_LOG_ROUNDS = 12