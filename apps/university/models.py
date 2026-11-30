from django.db import models

class Faculty(models.Model):
    name = models.CharField(max_length=180, unique=True)
    code = models.CharField(max_length=30, blank=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self): return self.name

class Department(models.Model):
    faculty = models.ForeignKey(Faculty, on_delete=models.PROTECT, related_name="departments")
    name = models.CharField(max_length=180)
    def __str__(self): return f"{self.faculty}: {self.name}"
    class Meta: unique_together = ("faculty","name")

class Direction(models.Model):
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name="directions")
    name = models.CharField(max_length=180)
    code = models.CharField(max_length=30, blank=True)
    def __str__(self): return self.name
    class Meta: unique_together = ("department","name")

class StudentGroup(models.Model):
    direction = models.ForeignKey(Direction, on_delete=models.PROTECT, related_name="groups")
    name = models.CharField(max_length=50)
    course = models.PositiveSmallIntegerField(default=1)
    academic_year = models.CharField(max_length=9, blank=True, help_text="Masalan: 2026-2027")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self): return self.name
    class Meta:
        ordering = ("name",)
        unique_together = ("direction","name","academic_year")
