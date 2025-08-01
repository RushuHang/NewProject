from django.db import models
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group

USER_MODEL = get_user_model()

class MenuGroup(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    icon = models.CharField(max_length=50, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('name',)
        verbose_name = 'Menu Group'
        verbose_name_plural = 'Menu Groups'

    def __str__(self):
        return f"{self.name}"
    

class Menu(models.Model):
    name = models.CharField(max_length=100, unique=True)
    group = models.ForeignKey(MenuGroup, on_delete=models.SET_NULL, null=True, blank=True, related_name='menu')
    user_group = models.ManyToManyField(Group, null=True, blank=True, related_name='menu')
    url = models.CharField(max_length=200, unique=True, null=True, blank=True)
    icon = models.CharField(max_length=50, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    order = models.IntegerField(default=0)
    parent = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='children')

    class Meta:
        ordering = ['order']
        verbose_name = 'Menu'
        verbose_name_plural = 'Menus'

    def __str__(self):
        return self.name
    

    
