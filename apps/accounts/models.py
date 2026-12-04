from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "admin", "Administrator"
        TUTOR = "tutor", "Tyutor"
        STUDENT = "student", "Talaba"
    role = models.CharField(max_length=12, choices=Role.choices, default=Role.STUDENT, db_index=True)
    full_name = models.CharField(max_length=180, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True)
    bio = models.TextField(blank=True)
    avatar_border_color = models.CharField(max_length=7, blank=True, default="")
    must_change_password = models.BooleanField(default=False, db_index=True)
    is_active = models.BooleanField(default=True)

    def save(self, *args, **kwargs):
        if self._state.adding and self.role == self.Role.STUDENT and not self.is_superuser:
            self.must_change_password = True
        if not self.full_name:
            self.full_name = self.get_full_name() or self.username
        super().save(*args, **kwargs)

    def __str__(self):
        return self.full_name or self.username
