from rest_framework import serializers
from .models import Menu, MenuGroup

class RecursiveField(serializers.Serializer):
    def to_representation(self, value):
        serializer = self.parent.parent.__class__(value, context=self.context)
        return serializer.data


class MenuSerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = Menu
        fields = (
            'id', 'name', 'url', 'icon', 'order',
            'parent', 'group', 'children',
        )
        read_only_fields = ('children', 'id',)
        extra_kwargs = {
            'parent': {'write_only': True},
            'group': {'write_only': True},
        }

    def get_children(self, obj):
        children = obj.children.all().order_by('order')
        return MenuSerializer(children, many=True).data




class MenuGroupSerializer(serializers.ModelSerializer):
    menus = serializers.SerializerMethodField()

    class Meta:
        model = MenuGroup
        fields = ('id', 'name', 'description', 'icon', 'menus')
        extra_kwargs = {
            'description': {'write_only': True}
        }

    def get_menus(self, obj):
        # Get only top-level menus of this group
        menus = Menu.objects.filter(group=obj, parent__isnull=True).order_by('order')
        return MenuSerializer(menus, many=True).data

