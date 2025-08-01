from django.urls import path
from .views import report_list, report_create, report_detail, fetch_report_data

urlpatterns = [
    path('', report_list, name='report-list'),
    path('create/', report_create, name='report-create'),
    path('<int:pk>', report_detail, name='report-detail'),
    path('<int:report_id>/data', fetch_report_data, name='fetch-report-data'),
]