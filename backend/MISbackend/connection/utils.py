import binascii
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import datetime
import re
from dateutil import parser as date_parser

import base64, os
from dotenv import load_dotenv

from django.db import connections
from django.conf import settings

from sqlalchemy import create_engine
from sqlalchemy.engine.url import URL

from . import models as connnection_models

load_dotenv()

ENGINE_MAP = {
    'postgres':   'django.db.backends.postgresql',
    'mysql':      'mysql.connector.django', 
    'sqlite':     'django.db.backends.sqlite3',
    'oracle':     'django.db.backends.oracle',
    'mssql':      'mssql',
}

SQLALCHEMY_ENGINE_MAP = {
    "django.db.backends.postgresql": "postgresql+psycopg2",
    "django.db.backends.mysql": "mysql+mysqlconnector",
    "django.db.backends.oracle": "oracle+oracledb",
    "django.db.backends.sqlite3": "sqlite",
    "django.db.backends.sql_server.pyodbc": "mssql+pyodbc",
}


try:
    MASTER_KEY = base64.urlsafe_b64decode(os.environ["APP_AES_KEY"])
except (binascii.Error, KeyError) as e:
    raise RuntimeError("Invalid or missing APP_AES_KEY env var") from e
def encrypt_pw(plain: str) -> str:
    aes = AESGCM(MASTER_KEY)
    nonce = os.urandom(12)
    ct = aes.encrypt(nonce, plain.encode(), None)
    return base64.urlsafe_b64encode(nonce + ct).decode()

def decrypt_pw(token: str) -> str:
    raw = base64.urlsafe_b64decode(token)
    nonce, ct = raw[:12], raw[12:]
    aes = AESGCM(MASTER_KEY)
    return aes.decrypt(nonce, ct, None).decode()

def create_sqlalchemy_engine(config: dict):
    dialect = SQLALCHEMY_ENGINE_MAP.get(config["ENGINE"])
    if not dialect:
        raise ValueError(f"Unsupported engine: {config['ENGINE']}")

    db_url = URL.create(
        drivername=dialect,
        username=config["USER"],
        password=config["PASSWORD"],
        host=config["HOST"],
        port=config["PORT"],
        database=config["NAME"],
        query=config.get("OPTIONS") or {},
    )

    engine = create_engine(db_url, pool_pre_ping=True, echo=False)
    return engine


def auto_cast_parameters(params: dict) -> dict:
    def auto_cast(value):
        if isinstance(value, str):
            # Check for null
            if value.lower() in ('null', 'none'):
                return None

            # Check for boolean
            if value.lower() == 'true':
                return True
            if value.lower() == 'false':
                return False

            # Check for int
            if re.match(r'^-?\d+$', value):
                return int(value)

            # Check for float
            if re.match(r'^-?\d+\.\d+$', value):
                return float(value)

            # Check for date/datetime
            try:
                parsed = date_parser.parse(value)
                if re.match(r'^\d{4}-\d{2}-\d{2}$', value):
                    return parsed.date()  # Return as date
                return parsed  # Return full datetime
            except (ValueError, OverflowError):
                pass

        return value  # leave unchanged

    return {k: auto_cast(v) for k, v in params.items()}

