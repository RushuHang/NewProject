from sqlalchemy import create_engine
from urllib.parse import quote_plus


class BaseConnectionFactory:
    def __init__(self, data):
        self.data = data

    def get_url(self):
        raise NotImplementedError
    

    def create_engine(self):
        return create_engine(self.get_url(), pool_pre_ping=True)


class MySQLConnectionFactory(BaseConnectionFactory):
    def get_url(self):
        return (
            f"mysql+pymysql://{self.data['user']}:{quote_plus(self.data['password'])}"
            f"@{self.data['host']}:{self.data['port']}/{self.data['name']}"
        )


class PostgresConnectionFactory(BaseConnectionFactory):
    def get_url(self):
        return (
            f"postgresql+psycopg2://{self.data['user']}:{quote_plus(self.data['password'])}"
            f"@{self.data['host']}:{self.data['port']}/{self.data['name']}"
        )


class MSSQLConnectionFactory(BaseConnectionFactory):
    def get_url(self):
        # Use pyodbc with ODBC Driver 17
        return (
            f"mssql+pytds://{self.data['user']}:{quote_plus(self.data['password'])}"
            f"@{self.data['host']}:{self.data['port']}/{self.data['name']}"
            f"?driver=ODBC+Driver+17+for+SQL+Server&Encrypt=no"
        )


class OracleConnectionFactory(BaseConnectionFactory):
    def get_url(self):
        return (
            f"oracle+cx_oracle://{self.data['user']}:{quote_plus(self.data['password'])}"
            f"@{self.data['host']}:{self.data['port']}/{self.data['name']}"
        )


FACTORY_MAP = {
    "mysql": MySQLConnectionFactory,
    "postgres": PostgresConnectionFactory,
    "mssql": MSSQLConnectionFactory,
    "oracle": OracleConnectionFactory,
}
