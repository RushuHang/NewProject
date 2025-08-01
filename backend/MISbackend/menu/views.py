from rest_framework.decorators import api_view
from rest_framework.decorators import authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.response import Response

from django.db.models import Prefetch

from user.authentication import HubTokenAuthentication

from .utils import build_menu_tree
from .models import Menu, MenuGroup
from .serializers import MenuGroupSerializer, MenuSerializer


@api_view(['GET'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAuthenticated])
def user_menu(request):
    """
    Return menus associated with the logged-in user's groups.
    """
    user = request.user

    if not user.is_authenticated:
        return Response({"detail": "Authentication credentials were not provided."}, status=401)

    user_groups = request.user.groups.all()
    menu = MenuGroup.objects.all().prefetch_related(
        Prefetch('menu', queryset=Menu.objects.filter(user_group__in=user_groups).distinct().order_by('order')
                 .prefetch_related('children'))
    )

    serializer = MenuGroupSerializer(menu, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAdminUser])
def menu(request):
    groups = MenuGroup.objects.all().prefetch_related(
        Prefetch('menu', queryset=Menu.objects.filter(parent__isnull=True).prefetch_related('children'))
    )
    serializer = MenuGroupSerializer(groups, many=True)
    return Response(serializer.data)



@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def menu_group_list(request):
    """
    Return all menu groups.
    """
    menu_groups = MenuGroup.objects.all().order_by('name')
    serializer = MenuGroupSerializer(menu_groups, many=True)
    return Response(serializer.data, status=200)


@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def menu_group_create(request):
    """
    Create a new menu group.
    """
    serializer = MenuGroupSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)
    return Response(serializer.errors, status=400)

@api_view(['POST'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAdminUser])
def menu_create(request):
    """
    Create a new menu item.
    """
    serializer = MenuSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)
    return Response(serializer.errors, status=400)


@api_view(['PATCH'])
@authentication_classes([HubTokenAuthentication])
@permission_classes([IsAdminUser])
def menu_update(request, pk):
    """
    Update an existing menu item.
    """
    try:
        menu = Menu.objects.get(pk=pk)
    except Menu.DoesNotExist:
        return Response({'error': 'Menu not found'}, status=404)

    serializer = MenuSerializer(menu, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)