from django.contrib import admin
from .models import ActivityLog
@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display=("actor","action","object_type","created_at")
    readonly_fields=("actor","action","object_type","object_id","description","ip_address","created_at")
    def has_add_permission(self, request): return False
