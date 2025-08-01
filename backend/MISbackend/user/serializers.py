from django.contrib.auth.models import Permission, Group
from rest_framework import serializers


class PermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Permission
        fields = ['id', 'codename', 'name']
        ordering = ['codename']
        read_only_fields = ['id']

class GroupSerializer(serializers.ModelSerializer):
    permissions = PermissionSerializer(many=True, read_only=True)

    class Meta:
        model = Group
        fields = ['id', 'name', 'permissions']
        read_only_fields = ['id']
        ordering = ['name']