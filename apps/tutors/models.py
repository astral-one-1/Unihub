from django.conf import settings
from django.db import models
from apps.university.models import StudentGroup

class TutorProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="tutor_profile")
    position = models.CharField(max_length=120, blank=True)
    faculty = models.ForeignKey("university.Faculty", on_delete=models.PROTECT, null=True, blank=True)
    def __str__(self): return str(self.user)

class TutorGroup(models.Model):
    tutor = models.ForeignKey(TutorProfile, on_delete=models.CASCADE, related_name="assignments")
    group = models.ForeignKey(StudentGroup, on_delete=models.CASCADE, related_name="tutor_assignments")
    assigned_at = models.DateTimeField(auto_now_add=True)
    is_primary = models.BooleanField(default=False)
    class Meta:
        unique_together = ("tutor","group")
    def __str__(self): return f"{self.tutor} — {self.group}"
