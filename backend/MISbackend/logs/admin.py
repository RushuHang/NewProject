from django.contrib import admin
from .models import RequestLog

class RequestLogAdmin(admin.ModelAdmin):
    list_display = ['method', 'path', 'user', 'remote_addr', 'country', 'status_code', 'created_at']
    list_filter = ['method', 'status_code', 'country', 'device', 'created_at']
    search_fields = ['path', 'user_agent', 'remote_addr', 'referrer']


admin.site.register(RequestLog, RequestLogAdmin)
