from django.conf import settings
from django.db import models
class Conversation(models.Model):
    participants=models.ManyToManyField(settings.AUTH_USER_MODEL,related_name="conversations")
    title=models.CharField(max_length=180,blank=True)
    created_at=models.DateTimeField(auto_now_add=True)
class Message(models.Model):
    conversation=models.ForeignKey(Conversation,on_delete=models.CASCADE,related_name="messages")
    sender=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name="sent_messages")
    body=models.TextField()
    attachment=models.FileField(upload_to="chat/",blank=True,null=True)
    read_by=models.ManyToManyField(settings.AUTH_USER_MODEL,blank=True,related_name="read_messages")
    created_at=models.DateTimeField(auto_now_add=True)
    class Meta: ordering=("created_at",)
