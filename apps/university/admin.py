from django.contrib import admin
from .models import Faculty, Department, Direction, StudentGroup
admin.site.register([Faculty, Department, Direction, StudentGroup])
