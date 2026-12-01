from django.conf import settings
from django.db import models
from apps.university.models import StudentGroup

class SurveyTemplate(models.Model):
    category = models.CharField(max_length=100)
    title = models.CharField(max_length=220)
    description = models.TextField(blank=True)
    schema = models.JSONField(default=list, blank=True, help_text="Savollar uchun shablon JSON")
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="survey_templates")
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self): return self.title

class Survey(models.Model):
    class Status(models.TextChoices):
        DRAFT="draft","Qoralama"
        PUBLISHED="published","Ochiq"
        CLOSED="closed","Yopilgan"
        ARCHIVED="archived","Arxiv"
    template = models.ForeignKey(SurveyTemplate, on_delete=models.SET_NULL, null=True, blank=True, related_name="surveys")
    title = models.CharField(max_length=220)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=100, blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="surveys")
    target_groups = models.ManyToManyField(StudentGroup, blank=True, related_name="surveys")
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.DRAFT)
    allow_edit_response = models.BooleanField(default=False)
    starts_at = models.DateTimeField(null=True, blank=True)
    ends_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self): return self.title

class Question(models.Model):
    class Kind(models.TextChoices):
        SHORT="short_text","Qisqa matn"
        LONG="long_text","Uzun matn"
        SINGLE="single_choice","Bitta tanlov"
        MULTIPLE="multiple_choice","Bir nechta tanlov"
        DROPDOWN="dropdown","Ro'yxat"
        FILE="file_upload","Fayl"
        BIO="bio","Tarjimai hol"
        DATE="date","Sana"
        YES_NO="yes_no","Ha / Yo‘q"
        IMAGE="image_upload","Rasm"
    survey = models.ForeignKey(Survey, on_delete=models.CASCADE, related_name="questions")
    label = models.CharField(max_length=300)
    kind = models.CharField(max_length=20, choices=Kind.choices, default=Kind.SHORT)
    options = models.JSONField(default=list, blank=True)
    required = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    class Meta: ordering=("order","id")

class Submission(models.Model):
    survey = models.ForeignKey(Survey, on_delete=models.CASCADE, related_name="submissions")
    student = models.ForeignKey("students.StudentProfile", on_delete=models.CASCADE, related_name="survey_submissions")
    submitted_at = models.DateTimeField(auto_now=True)
    status = models.CharField(max_length=20, default="pending", choices=[("pending","Kutilmoqda"),("approved","Tasdiqlangan"),("rejected","Rad etilgan"),("info_requested","Qo‘shimcha ma’lumot so‘ralgan")])
    tutor_comment = models.TextField(blank=True)
    class Meta: unique_together=("survey","student")

class Answer(models.Model):
    submission = models.ForeignKey(Submission, on_delete=models.CASCADE, related_name="answers")
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="answers")
    text_value = models.TextField(blank=True)
    json_value = models.JSONField(null=True, blank=True)
    file_value = models.FileField(upload_to="survey_answers/", null=True, blank=True)
    class Meta: unique_together=("submission","question")
