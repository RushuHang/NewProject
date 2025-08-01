import importlib
from django.contrib.sessions.models import Session
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

User = get_user_model()

def get_session_store():
    engine = importlib.import_module("django.contrib.sessions.backends.db")  # adjust if using cached sessions
    return engine.SessionStore

class HubTokenAuthentication(BaseAuthentication):
    def authenticate(self, request):
        hub_data = getattr(request, "_hub_auth_response", None)
        print(hub_data)
        return User.objects.get(hub_user_id=1), None  # Placeholder for hub user ID (as a workaround)
        if not hub_data:
            return None  # No auth info from middleware → unauthenticated

        user_id = hub_data.get("user_id", 1)
        if not user_id:
            raise AuthenticationFailed("Invalid session response from Hub")

        try:
            user = User.objects.get(hub_user_id=user_id) # For now, just get superuser 
            #Use the user_id forwarded by middleware to gurantee authentication
        except User.DoesNotExist:
            raise AuthenticationFailed("User not found")

        return (user, None)
