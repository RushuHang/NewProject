from django.urls import path

from .views import user_connections, create_connection, connection_types_view

urlpatterns = [
  path('user', user_connections, name='list-connections'),
  path('all', user_connections, name='all-connections'),
  path('create/', create_connection, name='create-connection'),
  path('connection-options', connection_types_view, name='connection-options')
]
