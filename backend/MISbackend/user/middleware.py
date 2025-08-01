import os
import requests
from django.utils.deprecation import MiddlewareMixin

class HubAuthenticationMiddleware(MiddlewareMixin):
    def __call__(self, request):
        session_id = request.COOKIES.get('hsid')
        request._hub_auth_response = {'session_id': session_id or 'hsid'}
        return self.get_response(request)
        print(session_id)
        if session_id:
            try:
                request._hub_auth_response = {'session_id': session_id}
                return self.get_response(request)
                hub_response = requests.post(self.hub_url, json={"session_id": session_id}, timeout=5)
                if hub_response.status_code == 200:
                    request._hub_auth_response = hub_response.json()
                else:
                    request._hub_auth_response = None
            except Exception:
                request._hub_auth_response = None
        else:
            request._hub_auth_response = None

        return self.get_response(request)
