from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User
@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (("UniHub", {"fields": ("role","full_name","phone","avatar","bio")}),)
    add_fieldsets = UserAdmin.add_fieldsets + (("UniHub", {"fields": ("role","full_name","phone")}),)
    list_display = ("username","full_name","role","is_active","is_staff")
    list_filter = ("role","is_active","is_staff")
