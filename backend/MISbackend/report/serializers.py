from rest_framework import serializers
from menu.models import Menu
from connection.serializers import ConnectionSerializer
from .models import Report, Connection

class ReportSerializer(serializers.ModelSerializer):
    connection = serializers.PrimaryKeyRelatedField(queryset=Connection.objects.all())
    menu = serializers.PrimaryKeyRelatedField(queryset=Menu.objects.all(), required=False)
    submenu = serializers.PrimaryKeyRelatedField(queryset=Menu.objects.all(), required=False)
    
    parameters = serializers.DictField(
        child=serializers.JSONField(),
        write_only=True,
        required=False
    )

    class Meta:
        model = Report
        fields = [
            'id', 'name', 'description', 'sql_statement', 'prepared_statement',
            'connection', 'parameters', 'menu', 'submenu', 'menu',
            'created_at'
        ]
        read_only_fields = ['created_at', 'id']

    def create(self, validated_data):
        report = super().create(validated_data)

        # Update the submenu URL after the report has an ID
        submenu = validated_data.get('submenu')
        if submenu:
            submenu.url = f"/report/{report.id}/data"
            submenu.save(update_fields=['url'])
        else:
            menu = validated_data.get('menu')
            menu.url = f"/report/{report.id}/data"
            menu.save(update_fields=['url'])

        return report