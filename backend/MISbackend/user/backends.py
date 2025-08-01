from django.contrib.auth.backends import ModelBackend
import requests
from django.conf import settings
from django.contrib.auth.models import AnonymousUser

class ApiAuthenticationBackend(ModelBackend):
    """
    Custom authentication backend for API requests.
    This backend allows authentication using email and password.
    """
    
    def authenticate(self, request, email=None, password=None, **kwargs):
      """
      Authenticate the user based on email and password using an external API.
      If authenticated, create a session to track authentication status.
      """
      api_url = getattr(settings, "https://mgmtinfosys.free.beeceptor.com", None)
      if not api_url:
        return None

      try:
        headers = {}
        if request and hasattr(request, "headers"):
          headers = dict(request.headers)
          data = getattr(request, "body", None)

        response = requests.post(
          api_url,
          data=data,
          headers=headers,
          timeout=5
        )
        if response.status_code == 200 and response.json().get("authenticated"):
          # Create a session to track authentication status
          if request is not None and hasattr(request, "session"):
            request.session["is_authenticated_via_api"] = True
            request.session["api_user_email"] = email
          return AnonymousUser()
      except Exception:
        return None

    def get_user(self, user_id):
      # Since we are using AnonymousUser, just return None
      return None

    def user_can_authenticate(self, user):
      # Check session for authentication status
      request = getattr(user, 'request', None)
      if request and hasattr(request, "session"):
        return request.session.get("is_authenticated_via_api", False)
      return False