from django.conf import settings
from django.db import models
class StartupProject(models.Model):
    class Status(models.TextChoices):
        IDEA="idea","G'oya"
        RECRUITING="recruiting","Jamoa yig'moqda"
        ACTIVE="active","Faol"
        COMPLETED="completed","Yakunlangan"
    title=models.CharField(max_length=200)
    image=models.ImageField(upload_to="startups/", blank=True, null=True)
    summary=models.CharField(max_length=300)
    description=models.TextField(blank=True)
    owner=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name="owned_startups")
    members=models.ManyToManyField(settings.AUTH_USER_MODEL,blank=True,related_name="startup_memberships")
    skills_needed=models.JSONField(default=list,blank=True)
    status=models.CharField(max_length=12,choices=Status.choices,default=Status.IDEA)
    is_public=models.BooleanField(default=True)
    created_at=models.DateTimeField(auto_now_add=True)
    def __str__(self): return self.title
