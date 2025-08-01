from django.conf import settings
from django.db import connections, utils
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions, authentication

from rest_framework import serializers


class DatabaseConnectionSerializer(serializers.Serializer):
    connection_name = serializers.RegexField(
        r'^[\w\-]+$',  # only letters, numbers, _ and -
        max_length=50
    )
    vendor = serializers.ChoiceField(
        choices=[
            ('postgresql', 'PostgreSQL'),
            ('mysql',      'MySQL/MariaDB'),
            ('sqlite',     'SQLite'),
            ('oracle',     'Oracle'),
            ('mssql',      'SQL Server'),
        ]
    )
    host     = serializers.CharField(max_length=255)
    port     = serializers.IntegerField(min_value=1, max_value=65535)
    name     = serializers.CharField(max_length=255)
    user     = serializers.CharField(max_length=255)
    password = serializers.CharField(max_length=255, write_only=True)


ENGINE_MAP = {
    'postgresql': 'django.db.backends.postgresql',
    'mysql':      'mysql.connector.django', 
    'sqlite':     'django.db.backends.sqlite3',
    'oracle':     'django.db.backends.oracle',
    'mssql':      'mssql',
}


class DynamicDatabaseConnectView(APIView):
    """
    POST a JSON body like:

    {
      "connection_name": "reporting_db",
      "vendor":          "postgresql",
      "host":            "10.1.2.3",
      "port":            5432,
      "name":            "analytics",
      "user":            "readonly",
      "password":        "s3cret"
    }
    """
    authentication_classes = [
        # authentication.SessionAuthentication,
        # authentication.TokenAuthentication,
    ]
    permission_classes = [
        # permissions.IsAuthenticated
        permissions.AllowAny,  # tighten as needed
      ]

    def post(self, request):
        serializer = DatabaseConnectionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        vendor = data['vendor']
        if vendor not in ENGINE_MAP:
            return Response(
                {"detail": "Invalid or missing vendor."},
                status=status.HTTP_400_BAD_REQUEST
            )
        engine = ENGINE_MAP[vendor]
        conn_name = data['connection_name']

        db_settings = {
            'ENGINE': engine,
            'NAME':   data['name'],
            'USER':   data['user'],
            'PASSWORD': data['password'],
            'HOST':     data['host'],
            'PORT':     data['port'],
            "TIME_ZONE": settings.TIME_ZONE,   # or e.g. "UTC", "Asia/Kathmandu", None
            "OPTIONS":  {},
            "CONN_HEALTH_CHECKS": False,   
            "CONN_MAX_AGE": 0,  # 0 means no persistent connections
            "AUTOCOMMIT": True,
            "ATOMIC_REQUESTS": True,
        }

        connections.databases[conn_name] = db_settings

        try:
            conn = connections[conn_name]
            conn.ensure_connection()
        except utils.OperationalError as exc:
            # Clean up the bad connection slot to avoid dangling entries
            connections.databases.pop(conn_name, None)
            return Response(
                {"detail": "Unable to connect", "error": str(exc)},
                status=status.HTTP_400_BAD_REQUEST
            )

        # run a lightweight query to prove it really works
        with conn.cursor() as cur:
            cur.execute("SELECT 1;")
            cur.fetchone()

        return Response(
            {"detail": f"Successfully connected as '{conn_name}'"},
            status=status.HTTP_200_OK
        )
