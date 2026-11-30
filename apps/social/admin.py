from django.contrib import admin
from .models import SocialPost, PostLike, PostComment
admin.site.register([SocialPost,PostLike,PostComment])
