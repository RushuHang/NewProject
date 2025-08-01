from django.contrib import admin

from .models import Connection, ConnectionType

class ConnectionAdmin(admin.ModelAdmin):
    list_display = ('connection_name', 'vendor', 'host', 'port', 'user', 'name', 'created_at', 'updated_at')
    search_fields = ('connection_name', 'host', 'user', 'name')
    list_filter = ('vendor', 'user', 'created_at', 'updated_at', 'name')
    ordering = ('-created_at',)

admin.site.register(Connection, ConnectionAdmin)
