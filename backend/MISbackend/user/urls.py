from django.urls import path
from .views import *
urlpatterns = [
    path('hub-login/', hub_login_view, name='login'),
    path('csrf/', get_csrf_token, name='get_csrf_token'),
    path('permissions/', get_all_permissions, name='get_all_permissions'),
    path('user/permissions/', get_user_permissions, name='get_user_permissions'),
    path('user/groups/', get_user_groups, name='get_user_groups'),
    path('groups/', get_all_groups, name='get_all_groups'),
    path('group/create/', create_group, name='create_group'),
    path('group/manage-perms/', manage_group_permissions, name='manage_group_permissions'),
    path('group/manage-user/', assign_user_to_group, name='assign_user_to_group'),
]
