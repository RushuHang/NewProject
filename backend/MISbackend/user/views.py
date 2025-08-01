import os
from dotenv import load_dotenv
import urllib

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission, Group
from django.views.decorators.csrf import ensure_csrf_cookie
from django.contrib.sessions.models import Session

from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework import status

from .utils import decrypt_user_info
from .authentication import HubTokenAuthentication

from .serializers import PermissionSerializer, GroupSerializer

load_dotenv()

User = get_user_model()

@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])      
def hub_login_view(request):
    encrypted = request.data.get("encrypted")
    if not encrypted:
        return Response({"error": "Missing 'encrypted' parameter"}, status=status.HTTP_400_BAD_REQUEST)
    try:
        payload = decrypt_user_info(urllib.parse.unquote(encrypted), os.getenv("SHARED_SECRET_KEY"))
        user, created = User.objects.get_or_create(
            hub_user_id = payload.get('user_id'),
            display_name = payload.get("name"),
            email = payload.get("email"),
            is_staff = payload.get('role', '') == 'admin',
            is_superuser = payload.get('role', '') == 'admin',
        )
        if created:
            user.set_unusable_password()  # Hub users do not use passwords
            user.save()

        response = Response({"authenticated": user.is_authenticated, "created": created, "name": user.display_name}, status=status.HTTP_200_OK)
        response.set_cookie(
            'hsid', 
            payload.get('session_id'),
            httponly=True,
            # secure=True,
            path='/',
            max_age=60*60*24
        )

        return response

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
@ensure_csrf_cookie
@authentication_classes([])
@permission_classes([AllowAny])
def get_csrf_token(request):
    return Response({"detail": "CSRF cookie set"})
    

@api_view(['POST'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAdminUser])
def create_group(request):
    """
    Create a new group for the user.
    """
    group_name = request.data.get('group_name')
    if not group_name:
        return Response({"error": "Group name is required."}, status=status.HTTP_400_BAD_REQUEST)

    group, created = Group.objects.get_or_create(name=group_name)
    
    if created:
        return Response({"message": f"Group '{group.name}' created successfully."}, status=status.HTTP_201_CREATED)
    else:
        return Response({"message": f"Group '{group_name}' already exists."}, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def get_all_groups(request):
    """
    Get all groups in the system.
    """
    groups = Group.objects.all()
    serializer = GroupSerializer(groups, many=True)
    return Response({"groups": serializer.data}, status=status.HTTP_200_OK)

@api_view(['GET'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAuthenticated])
def get_user_groups(request):
    """
    Get groups for a specific user.
    """
    user = request.user
    if not user:
        return Response({"error": "User ID is required."}, status=status.HTTP_400_BAD_REQUEST)

    groups = user.groups.all()
    serializer = GroupSerializer(groups, many=True)
    return Response({"groups": serializer.data}, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAuthenticated])
def get_all_permissions(request):
    """
    Get all permissions available in the system.
    """
    permissions = Permission.objects.all()
    serializer = PermissionSerializer(permissions, many=True)
    return Response({"permissions": serializer.data}, status=status.HTTP_200_OK)


@api_view(['PUT'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAdminUser])
def assign_permissions_to_user(request):
    """
    Assign permissions to a user.
    """
    user_id = request.data.get('user_id')
    permissions = request.data.get('permissions', [])

    if not user_id or not permissions:
        return Response({"error": "User ID and permissions are required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User does not exist."}, status=status.HTTP_404_NOT_FOUND)
    
    permission_qs = Permission.objects.filter(codename__in=permissions)

    if not permission_qs.exists():
        return Response({"error": "No valid permissions found."}, status=status.HTTP_404_NOT_FOUND)
    
    user.user_permissions.add(*permission_qs)

    return Response({"message": "Permissions assigned successfully."}, status=status.HTTP_200_OK)


@api_view(['GET'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAuthenticated])
def get_user_permissions(request):
    """
    Get permissions for the authenticated user.
    """
    if not request.user.is_authenticated:
        return Response({"error": "User is not authenticated."}, status=status.HTTP_401_UNAUTHORIZED)
    groups = request.user.groups.all()
    permissions = Permission.objects.filter(group__in=groups).distinct()
    serializer = PermissionSerializer(permissions, many=True)
    return Response({"permissions": serializer.data}, status=status.HTTP_200_OK)


@api_view(['PUT'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAdminUser])
def manage_group_permissions(request):
    """
    Overwrite a group's permissions with the given list of permission IDs.
    """
    group_id = request.data.get('group_id')
    permission_ids = request.data.get('permission_ids', [])

    if not group_id or not isinstance(permission_ids, list):
        return Response({"error": "Both 'group_id' and 'permission_ids' are required."},
                        status=status.HTTP_400_BAD_REQUEST)

    try:
        group = Group.objects.get(id=group_id)
    except Group.DoesNotExist:
        return Response({"error": f"Group with ID {group_id} does not exist."},
                        status=status.HTTP_404_NOT_FOUND)

    # Fetch valid permissions
    valid_permissions = Permission.objects.filter(id__in=permission_ids)
    valid_ids = set(valid_permissions.values_list('id', flat=True))
    missing_ids = set(permission_ids) - valid_ids

    if missing_ids:
        return Response({"error": f"Permission ID(s) not found: {', '.join(map(str, missing_ids))}"},
                        status=status.HTTP_404_NOT_FOUND)

    # Overwrite group permissions
    group.permissions.set(valid_permissions)

    return Response({
        "message": f"Permissions for group '{group.name}' updated successfully.",
        "assigned_permission_ids": list(valid_ids)
    }, status=status.HTTP_200_OK)


@api_view(['PUT'])
@authentication_classes([HubTokenAuthentication]) 
@permission_classes([IsAdminUser])  
def assign_user_to_group(request):
    """
    Freshly assign a user to given group(s).
    If group_ids is an empty list, user will be removed from all groups.
    """
    user_id = request.data.get('user_id')
    group_ids = request.data.get('group_ids')

    if user_id is None or group_ids is None:
        return Response(
            {"error": "'user_id' and 'group_ids' are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)

    # Clear all groups and assign new ones
    user.groups.set(Group.objects.filter(id__in=group_ids))
    user.save()


    if user.groups.exists():
        return Response(
            {"message": f"User '{user.display_name}' assigned to groups: {', '.join(user.groups.values_list('name', flat=True))}"},
            status=status.HTTP_200_OK
        )
    
    return Response(
        {"message": f"User '{user.display_name}' removed from all groups."},
        status=status.HTTP_200_OK
    )
