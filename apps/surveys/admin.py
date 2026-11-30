from django.contrib import admin
from .models import SurveyTemplate, Survey, Question, Submission, Answer
class QuestionInline(admin.TabularInline):
    model=Question
    extra=1
class SurveyAdmin(admin.ModelAdmin):
    inlines=[QuestionInline]
    list_display=("title","created_by","status","created_at")
    list_filter=("status",)
admin.site.register(SurveyTemplate)
admin.site.register(Survey, SurveyAdmin)
admin.site.register([Submission,Answer])
