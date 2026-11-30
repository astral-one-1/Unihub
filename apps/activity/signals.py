from django.db.models.signals import post_save
from django.dispatch import receiver
from django.conf import settings
from apps.students.models import StudentProfile
from apps.surveys.models import Survey, Submission
from apps.applications.models import Application
from .models import ActivityLog

@receiver(post_save,sender=StudentProfile)
def student_saved(sender,instance,created,**kwargs):
    ActivityLog.objects.create(actor=instance.user,action="student_created" if created else "student_updated",
        object_type="StudentProfile",object_id=str(instance.pk),description=f"Talaba profili: {instance.user}")

@receiver(post_save,sender=Survey)
def survey_saved(sender,instance,created,**kwargs):
    ActivityLog.objects.create(actor=instance.created_by,action="survey_created" if created else "survey_updated",
        object_type="Survey",object_id=str(instance.pk),description=instance.title)

@receiver(post_save,sender=Submission)
def submission_saved(sender,instance,created,**kwargs):
    if created:
        ActivityLog.objects.create(actor=instance.student.user,action="survey_submitted",
            object_type="Submission",object_id=str(instance.pk),description=instance.survey.title)

@receiver(post_save,sender=Application)
def application_saved(sender,instance,created,**kwargs):
    if created:
        ActivityLog.objects.create(actor=instance.student.user,action="application_submitted",
            object_type="Application",object_id=str(instance.pk),description=instance.title)
