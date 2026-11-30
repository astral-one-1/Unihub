from django.conf import settings
from django.db import models
from apps.university.models import StudentGroup

class StudentProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="student_profile")
    group = models.ForeignKey(StudentGroup, on_delete=models.PROTECT, related_name="students")
    student_number = models.CharField(max_length=40, unique=True)
    course = models.PositiveSmallIntegerField(default=1)
    gpa = models.DecimalField(max_digits=3, decimal_places=2, null=True, blank=True)
    skills = models.JSONField(default=list, blank=True)
    achievements = models.JSONField(default=list, blank=True)
    is_group_leader = models.BooleanField(default=False)
    enrollment_date = models.DateField(null=True, blank=True)
    def __str__(self): return f"{self.user} ({self.student_number})"
