from django.contrib import admin
from .models import Application
@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display=("title","student","status","assigned_tutor","created_at")
    list_filter=("status","category")
