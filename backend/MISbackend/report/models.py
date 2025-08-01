from django.db import models
from connection.models import Connection
from menu.models import Menu


class Report(models.Model):
  """
  Represents a report query with its parameters and SQL statement.
  """
  name = models.CharField(max_length=255, unique=True)
  menu = models.ForeignKey(Menu, on_delete=models.CASCADE, related_name='reports', blank=True, null=True)
  submenu = models.ForeignKey(Menu, on_delete=models.CASCADE, related_name='report', blank=True, null=True)
  header = models.CharField(max_length=255, blank=True, null=True)
  connection = models.ForeignKey(Connection, on_delete=models.CASCADE, related_name='reports')
  description = models.TextField(blank=True, null=True)
  sql_statement = models.TextField()
  parameters = models.JSONField(default=dict, blank=True, null=True)
  prepared_statement = models.TextField(blank=True, null=True)
  is_active = models.BooleanField(default=True)
  created_at = models.DateTimeField(auto_now_add=True)
  updated_at = models.DateTimeField(auto_now=True)

  def __str__(self):
    return self.name

  class Meta:
    verbose_name = "Report"
    verbose_name_plural = "Reports"
    ordering = ['created_at']