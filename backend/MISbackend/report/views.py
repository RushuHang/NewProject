from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import ensure_csrf_cookie

from rest_framework.decorators import api_view
from rest_framework.decorators import authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.authentication import SessionAuthentication
from rest_framework.response import Response
from rest_framework import status
from rest_framework.pagination import PageNumberPagination

from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

import re

from connection.serializers import ConnectionSerializer
from connection.utils import decrypt_pw
from .utils import extract_values
from .models import Report
from .serializers import ReportSerializer
from connection.factories import FACTORY_MAP
from user.authentication import HubTokenAuthentication


@api_view(['GET'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAuthenticated])
def report_list(request):
    reports = Report.objects.values(
        'menu', 'name', 'id',
    ).order_by('-created_at')

    paginator = PageNumberPagination()
    paginator.page_size = request.GET.get('page_size', 10)
    result_page = paginator.paginate_queryset(reports, request)
    
    return paginator.get_paginated_response(result_page)


@api_view(['GET'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAuthenticated])
def report_detail(request, pk):
    """
    Render the report detail page (only for authenticated users).
    """
    report = get_object_or_404(Report, pk=pk)

    # if not request.user.has_perm('report.view_report', report):
    #     return Response({'detail': 'You do not have permission to view this report.'}, status=status.HTTP_403_FORBIDDEN)

    connection = report.connection

    connection_data = {
        "host": connection.host,
        "port": connection.port,
        "user": connection.user,
        "password": decrypt_pw(connection.password),
        "name": connection.name,
        "vendor": connection.vendor,
    }

    serializer = ConnectionSerializer(data=connection_data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    validated_data = serializer.validated_data
    vendor = validated_data['vendor'].lower()

    if vendor not in FACTORY_MAP:
        return Response(
            {"detail": f"Invalid vendor '{vendor}'. Supported: {list(FACTORY_MAP.keys())}"},
            status=status.HTTP_400_BAD_REQUEST
        )

    factory_class = FACTORY_MAP[vendor]
    factory = factory_class(validated_data)

    try:
        engine = factory.create_engine()
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))  # Simple health check
    except SQLAlchemyError:
        return Response(
            {
                "detail": "Connection failed",
                "error": "Could not connect to the database",
                "vendor": vendor,
                "solution_hint": "Check credentials, network, and driver installation"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    report_serializer = ReportSerializer(report)
    return Response(report_serializer.data)


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def fetch_report_data(request, report_id):
    """
    Fetch data for a report based on the provided parameters.
    """
    # if not request.user.has_perm('report.view_report', report_id):
    #     return Response({'detail': 'You do not have permission to view this report.'}, status=status.HTTP_403_FORBIDDEN)
    
    report = get_object_or_404(Report, id=report_id)

    #if prepared stmt is provided from fe, use it, else, use one from report
    prepared_statement = request.data.get('prepared_statement') 
    print(prepared_statement)
    if not report.is_active:
        return Response({"error": "Report is inactive"}, status=status.HTTP_404_NOT_FOUND)
    try:
        connection = report.connection
        vendor = connection.vendor.lower()

        if vendor not in FACTORY_MAP:
            return Response(
                {"detail": f"Invalid vendor '{vendor}'. Supported: {list(FACTORY_MAP.keys())}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        factory_class = FACTORY_MAP[vendor]
        connection_data = {
            "host": connection.host,
            "port": connection.port,
            "user": connection.user,
            "password": decrypt_pw(connection.password),
            "name": connection.name,
        }

        # Build the SQLAlchemy engine
        factory = factory_class(connection_data)
        engine = factory.create_engine()

        # Prepare the query and extract parameters
        parameters = request.data.get('parameters', {})
        parameters = extract_values(parameters)
        limit = request.data.get('limit', 100)
        offset = request.data.get('offset', 0)

        prepared_statement = re.sub(r';\s*$', '', prepared_statement)
        has_limit = re.search(r'\blimit\b', prepared_statement, re.IGNORECASE)
        has_offset = re.search(r'\boffset\b', prepared_statement, re.IGNORECASE)

        if limit and not has_limit:
            if int(limit) <= 0:
                return Response({"error": "Invalid limit parameter"}, status=status.HTTP_400_BAD_REQUEST)
            parameters["limit"] = int(limit)
            prepared_statement += f" LIMIT {limit}"
        
        if offset and not has_offset:
            if int(offset) < 0:
                return Response({"error": "Invalid offset parameter"}, status=status.HTTP_400_BAD_REQUEST)
            parameters["offset"] = int(offset)
            prepared_statement += f" OFFSET {offset}"

        query_text = text(prepared_statement)
        # Execute the query
        with engine.connect() as conn:
            result = conn.execute(query_text, parameters) if parameters else conn.execute(query_text)
            rows = [dict(row._mapping) for row in result.fetchall()]

        return Response({
            "data": rows,
            "message": "Report data fetched successfully"
        }, status=status.HTTP_200_OK)

    except SQLAlchemyError as e:
        return Response({
            "error": str(e),
            "query": report.prepared_statement,
            "parameters": parameters
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAdminUser])
def report_create(request):
    if not request.user.has_perm('report.can_add_report'):
        return Response({'detail': 'You do not have permission to add reports.'}, status=status.HTTP_403_FORBIDDEN)

    serializer = ReportSerializer(data=request.data)

    if serializer.is_valid():
        print("Creating report with data:", serializer.validated_data)
        try:
            # Extract connection data without saving
            connection = serializer.validated_data['connection']
            vendor = connection.vendor.lower()

            if vendor not in FACTORY_MAP:
                return Response(
                    {"detail": f"Invalid vendor '{vendor}'. Supported: {list(FACTORY_MAP.keys())}"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            factory_class = FACTORY_MAP[vendor]
            connection_data = {
                "host": connection.host,
                "port": connection.port,
                "user": connection.user,
                "password": decrypt_pw(connection.password),  # double decryption as needed
                "name": connection.name,
            }

            # Build the SQLAlchemy engine
            factory = factory_class(connection_data)
            engine = factory.create_engine()

            # Prepare the query and extract parameters
            query_text = text(serializer.validated_data['prepared_statement'])
            parameters = request.data.get('parameters', {})
            parameters = extract_values(parameters)

            # Execute the query
            with engine.connect() as conn:
                result = conn.execute(query_text, parameters) if parameters else conn.execute(query_text)
                result.fetchone() 
                #save if the query executes successfully.
                serializer.save()

            return Response({
                "message": "Report created successfully"
            }, status=status.HTTP_201_CREATED)

        except SQLAlchemyError as e:
            return Response({
                "error": str(e),
                "query": serializer.validated_data['prepared_statement'],
                "parameters": parameters
            }, status=status.HTTP_400_BAD_REQUEST)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)