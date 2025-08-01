from django.urls import path
from .views import user_menu, menu_create, menu_update, menu

urlpatterns = [
    path('', user_menu, name='menu_list'),
    path('all', menu, name='all_menu'),
    path('create/', menu_create, name='menu_create'),
    path('update/<int:pk>/', menu_update, name='menu_update'),
    # path('delete/<int:pk>/', menu_delete, name='menu_delete'),
]