from .models import Connection
from rest_framework import serializers


class ConnectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Connection
        fields = '__all__'
        # extra_kwargs = {
        #     'password': {'write_only': True},
        #     'user': {'write_only': True},
        #     'host': {'write_only': True},
        #     'port': {'write_only': True},
        #     'name': {'write_only': True},
        #     'options': {'write_only': True},
        # }

    # def create(self, validated_data):
    #     validated_data['owner'] = self.context['request'].user
    #     return super().create(validated_data)
