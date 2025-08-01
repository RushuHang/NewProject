from django.contrib import admin
from .models import Menu, MenuGroup

class MenuAdmin(admin.ModelAdmin):
    list_display = ('name', 'group', 'url', 'is_active', 'order', 'parent')
    search_fields = ('name', 'url')
    list_filter = ('is_active',)
    ordering = ('parent', 'order',)

class MenuGroupAdmin(admin.ModelAdmin):
    list_display = ('name',)
    search_fields = ('name',)


admin.site.register(Menu, MenuAdmin)
admin.site.register(MenuGroup, MenuGroupAdmin)