from rest_framework.decorators import api_view
from rest_framework.decorators import authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy import text


from .factories import FACTORY_MAP

from .serializers import ConnectionSerializer
from .models import Connection, ConnectionType
from user.authentication import HubTokenAuthentication

@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def connection_types_view(request):
    """
    Return a list of available connection types.
    """
    data = [
        {"value": choice.value, "label": choice.label}
        for choice in ConnectionType
    ]
    return Response(data, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAuthenticated])
def user_connections(request):
    """
    List all connections for the authenticated user with pagination.
    """
    connections = Connection.objects.filter(owner=request.user).order_by('-id')
    
    paginator = PageNumberPagination()
    paginator.page_size = request.GET.get('page_size', 10)  # Default to 10 per page    
    paginated_connections = paginator.paginate_queryset(connections, request) 
       
    serializer = ConnectionSerializer(paginated_connections, many=True)
    
    return paginator.get_paginated_response(serializer.data)


@api_view(['GET'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAdminUser])
def all_connections(request):
    """
    List all connections in the system (admin only).
    """
    if not request.user.is_staff:
        return Response({"error": "You do not have permission to view all connections."}, status=status.HTTP_403_FORBIDDEN)

    connections = Connection.objects.all().order_by('-id')
    
    paginator = PageNumberPagination()
    paginator.page_size = request.GET.get('page_size', 10)

@api_view(['POST'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAuthenticated])
def create_connection(request):
    """
    Create and test a SQLAlchemy engine for a dynamic database connection.
    """
    serializer = ConnectionSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    vendor = data['vendor']

    if vendor not in FACTORY_MAP:
        return Response(
            {"detail": f"Invalid vendor '{vendor}'. Supported: {list(FACTORY_MAP.keys())}"},
            status=status.HTTP_400_BAD_REQUEST
        )

    factory_class = FACTORY_MAP[vendor]
    factory = factory_class(data)

    try:
        engine = factory.create_engine()
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            result.fetchone()

    except SQLAlchemyError as e:
        return Response(
            {
                "detail": "Connection failed",
                "error": "Could not connect to the database",
                "vendor": vendor,
                "solution_hint": "Check credentials, network, and driver installation"
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    serializer.save(
        owner=request.user,
        connection_name=data['connection_name'],
        vendor=vendor,
        host=data['host'],
        port=data['port'],
        user=data['user'],
        password=data['password'],
        name=data['name'],
    )
    return Response({
        "detail": f"{vendor.upper()} connection established successfully",
        "connection_name": data.get("connection_name"),
        "vendor": vendor,
        "sqlalchemy_url": engine.url.render_as_string(hide_password=True),
    }, status=status.HTTP_201_CREATED)