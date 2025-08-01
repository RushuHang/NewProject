from django.contrib.auth import models
from django.db.models.query import QuerySet
from django.db.models import Q
from . import models as user_models


class UserManager(models.BaseUserManager):
    def _create_user(self, email, password, display_name, **extra_fields):
        if not email:
            raise ValueError("Email is a required field.")
        if not password:
            raise ValueError("Password is a required field.")
        if not display_name:
            raise ValueError("Name is a required field.")

        email = self.normalize_email(email)
        user = self.model(email=email, display_name=display_name, **extra_fields)
        user.set_password(password)
        ###############################
        user.hub_user_id = 1 # REMOVE IT IN PRODUCTION
        ###############################
        user.save(using=self._db)

        return user

    def create_superuser(self, email, password, display_name, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        # extra_fields.setdefault('role', user_models.User.Role.SUPER_USER)
        return self._create_user(email, password, display_name, **extra_fields)

    def create_staffuser(self, email, password, display_name, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        # extra_fields.setdefault('role', user_models.User.Role.SCT)
        return self._create_user(email, password, display_name, **extra_fields)

    def create_user(self, email, password, display_name, **extra_fields):
        # extra_fields.setdefault('role', user_models.User.Role.BANK)
        return self._create_user(email, password, display_name, **extra_fields)
