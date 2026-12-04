from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (("UniHub", {
        "fields": ("role", "full_name", "phone", "avatar", "bio", "must_change_password")
    }),)
    add_fieldsets = UserAdmin.add_fieldsets + (("UniHub", {
        "fields": ("role", "full_name", "phone")
    }),)
    readonly_fields = ("must_change_password",)
    list_display = ("username", "full_name", "role", "must_change_password", "is_active", "is_staff")
    list_filter = ("role", "must_change_password", "is_active", "is_staff")
