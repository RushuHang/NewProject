from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from .managers import UserManager


class User(AbstractBaseUser, PermissionsMixin):
    hub_user_id = models.PositiveBigIntegerField(unique=True, null=False, blank=False)
    email = models.EmailField(unique=True)
    display_name = models.CharField(max_length=150)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)
    date_joined = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['display_name']

    objects = UserManager()

    def __str__(self):
        return self.email


class UserHubUser(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='hub_user')
    hub_user_id = models.CharField(max_length=255, unique=True)

    def __str__(self):
        return f"{self.user.email} - {self.hub_id}"
