import os
from rest_framework.authentication import BaseAuthentication
from rest_framework import exceptions
import firebase_admin
from firebase_admin import credentials, auth as firebase_auth
from .models import UserProfile


def _init_firebase():
    if not firebase_admin._apps:
        cred_path = os.getenv('FIREBASE_CREDENTIALS')
        if not cred_path:
            raise RuntimeError('FIREBASE_CREDENTIALS not set')
        cred = credentials.Certificate(cred_path)
        firebase_admin.initialize_app(cred)


class FirebaseAuthentication(BaseAuthentication):
    def authenticate(self, request):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return None

        if not auth_header.startswith('Bearer '):
            raise exceptions.AuthenticationFailed('Invalid Authorization header')

        token = auth_header.split(' ')[1]

        try:
            _init_firebase()
            decoded = firebase_auth.verify_id_token(token)
        except Exception as e:
            raise exceptions.AuthenticationFailed('Invalid or expired token') from e

        uid = decoded.get('uid')
        if not uid:
            raise exceptions.AuthenticationFailed('Invalid token payload')

        # get or create local user profile
        user_profile, _ = UserProfile.objects.get_or_create(firebase_uid=uid, defaults={'user_name': decoded.get('name') or decoded.get('email')})

        # Django-rest-framework expects a tuple (user, auth)
        return (user_profile, None)
