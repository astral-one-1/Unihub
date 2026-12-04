from django.conf import settings
from django.db import models


class SocialPost(models.Model):
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="social_posts")
    title = models.CharField(max_length=200, blank=True)
    category = models.CharField(max_length=80, blank=True)
    content = models.TextField()
    image = models.ImageField(upload_to="social/", blank=True, null=True)
    image_2 = models.ImageField(upload_to="social/", blank=True, null=True)
    image_3 = models.ImageField(upload_to="social/", blank=True, null=True)
    image_4 = models.ImageField(upload_to="social/", blank=True, null=True)
    image_5 = models.ImageField(upload_to="social/", blank=True, null=True)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.author}: {(self.title or self.content)[:50]}"


class PostLike(models.Model):
    post = models.ForeignKey(SocialPost, on_delete=models.CASCADE, related_name="likes")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("post", "user")


class PostComment(models.Model):
    post = models.ForeignKey(SocialPost, on_delete=models.CASCADE, related_name="comments")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
