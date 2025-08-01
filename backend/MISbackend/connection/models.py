from django.conf import settings
from django.db import models
from django.contrib.auth import get_user_model
from .utils import encrypt_pw

class ConnectionType(models.TextChoices):
  POSTGRESQL = 'postgres', 'PostgreSQL'
  MYSQL = 'mysql', 'MySQL/MariaDB'
  ORACLE = 'oracle', 'Oracle'
  MSSQL = 'mssql', 'SQL Server'


class Connection(models.Model):
  """
  Represents a database connection configuration.
  """
  owner     = models.ForeignKey(get_user_model(), on_delete=models.CASCADE, default=None, null=True, blank=True, related_name='connections')
  connection_name = models.CharField(max_length=100, unique=True, default=None, null=True, blank=True)
  vendor = models.CharField(max_length=20, choices=ConnectionType.choices, default=ConnectionType.POSTGRESQL.name)
  host = models.CharField(max_length=255)
  port = models.IntegerField()
  user = models.CharField(max_length=100)
  password = models.CharField(max_length=255)
  name = models.CharField(max_length=100)
  connection_type = models.CharField(max_length=20, choices=ConnectionType.choices, default=ConnectionType.POSTGRESQL.name)
  time_zone = models.CharField(max_length=50, default=settings.TIME_ZONE, blank=True, null=True)
  options = models.JSONField(default=dict, blank=True, null=True)
  conn_health_checks = models.BooleanField(default=False)
  conn_max_age = models.IntegerField(default=60) # 1 minute
  autocommit = models.BooleanField(default=True)
  atomic_requests = models.BooleanField(default=True)
  created_at = models.DateTimeField(auto_now_add=True)
  updated_at = models.DateTimeField(auto_now=True)

  def __str__(self):
    return self.name
  
  def save(self, *args, **kwargs):
    """
    Override save method to ensure password is encrypted.
    """
    self.password = encrypt_pw(self.password)
    super().save(*args, **kwargs)

  class Meta:
    verbose_name = "Database Connection"
    verbose_name_plural = "Database Connections"
    ordering = ['name']