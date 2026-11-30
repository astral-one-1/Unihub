from django.contrib import admin
from .models import TutorProfile, TutorGroup
admin.site.register([TutorProfile, TutorGroup])
