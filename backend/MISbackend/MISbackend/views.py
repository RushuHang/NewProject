from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework import status
from rest_framework.response import Response

def handler404(request, exceptions=None):
  return Response(
    {"detail": "Page not found."}, status= status.HTTP_404_NOT_FOUND
  )