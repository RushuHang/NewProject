from django.contrib import admin

from .models import User, UserHubUser

class UserAdmin(admin.ModelAdmin):
    list_display = ('email', 'display_name', 'is_active', 'is_staff', 'date_joined')
    search_fields = ('email', 'display_name')
    list_filter = ('is_active', 'groups')
    ordering = ('-date_joined',)
    readonly_fields = ('date_joined', 'last_login', 'hub_user_id')

    fieldsets = (
        (None, {
            'fields': ('hub_user_id','email', 'display_name', 'password')
        }),
        ('Permissions', {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')
        }),
        ('Important dates', {
            'fields': ('date_joined',)
        }),

        ('Advanced options', {
            'classes': ('collapse',),
            'fields': ('last_login',)
        }),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'display_name', 'password1', 'password2', 'is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')
        }),
    )



admin.site.register(User, UserAdmin)
admin.site.register(UserHubUser)
