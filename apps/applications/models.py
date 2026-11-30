from django.conf import settings
from django.db import models

class Application(models.Model):
    class Status(models.TextChoices):
        SUBMITTED="submitted","Yuborilgan"
        REVIEWING="reviewing","Ko'rib chiqilmoqda"
        APPROVED="approved","Qabul qilindi"
        REJECTED="rejected","Rad etildi"
        RETURNED="returned","Tuzatish uchun qaytarildi"
    student = models.ForeignKey("students.StudentProfile", on_delete=models.CASCADE, related_name="applications")
    assigned_tutor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="reviewed_applications")
    title = models.CharField(max_length=220)
    category = models.CharField(max_length=100, blank=True)
    payload = models.JSONField(default=dict, blank=True)
    attachment = models.FileField(upload_to="applications/", null=True, blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.SUBMITTED)
    tutor_comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self): return self.title
