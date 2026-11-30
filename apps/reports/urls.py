from django.urls import path
from .views import students_excel
urlpatterns=[path("students.xlsx",students_excel,name="students_excel")]
