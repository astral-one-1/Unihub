from rest_framework import serializers, viewsets
from rest_framework.permissions import IsAuthenticated, BasePermission
from apps.university.models import Faculty, Department, Direction, StudentGroup
from apps.students.models import StudentProfile
from apps.tutors.models import TutorProfile, TutorGroup
from apps.surveys.models import Survey, Question, Submission, Answer
from apps.applications.models import Application
from apps.startups.models import StartupProject
from apps.social.models import SocialPost, PostComment
from apps.notifications.models import Notification
from apps.activity.models import ActivityLog
from apps.chat.models import Conversation, Message
from apps.accounts.permissions import IsUniHubAdmin
from apps.accounts.services import user_managed_group_ids

class DenyAll(BasePermission):
    def has_permission(self, request, view):
        return False

class ModelSerializerBase(serializers.ModelSerializer):
    class Meta:
        fields="__all__"
        read_only_fields=("created_at","updated_at","submitted_at","assigned_at")

def serializer_for(model):
    return type(f"{model.__name__}Serializer",(ModelSerializerBase,),{"Meta":type("Meta",(ModelSerializerBase.Meta,),{"model":model,"fields":"__all__"})})

class ScopedViewSet(viewsets.ModelViewSet):
    permission_classes=[IsAuthenticated]
    def perform_create(self, serializer):
        model = serializer.Meta.model
        user = self.request.user
        if model is StudentProfile:
            group = serializer.validated_data.get("group")
            if user.role == "tutor":
                allowed = user_managed_group_ids(user) or []
                if not group or group.id not in allowed:
                    from rest_framework.exceptions import PermissionDenied
                    raise PermissionDenied("Siz faqat o'zingizga biriktirilgan guruhga talaba qo'sha olasiz.")
        if model is Survey:
            serializer.save(created_by=user)
            return
        if model is Submission:
            try:
                student = user.student_profile
            except Exception:
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied("Faqat talaba so'rovnomani topshirishi mumkin.")
            survey = serializer.validated_data.get("survey")
            if survey.status != "published" or not survey.target_groups.filter(pk=student.group_id).exists():
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied("Bu so'rovnoma sizning guruhingiz uchun ochiq emas.")
            serializer.save(student=student)
            return
        if model is Application:
            if user.role == "student":
                try: student = user.student_profile
                except Exception:
                    from rest_framework.exceptions import PermissionDenied
                    raise PermissionDenied("Talaba profili topilmadi.")
                serializer.save(student=student)
                return
        if any(f.name=="created_by" for f in model._meta.fields):
            serializer.save(created_by=user)
        else:
            serializer.save()

def build_viewset(model, admin_only=False):
    serializer=serializer_for(model)
    permission=[IsAuthenticated, IsUniHubAdmin] if admin_only else [IsAuthenticated]
    return type(f"{model.__name__}ViewSet",(ScopedViewSet,),{
        "queryset":model.objects.all(),
        "serializer_class":serializer,
        "permission_classes":permission,
    })

FacultyViewSet=build_viewset(Faculty,True)
DepartmentViewSet=build_viewset(Department,True)
DirectionViewSet=build_viewset(Direction,True)
StudentGroupViewSet=build_viewset(StudentGroup,True)
StudentProfileViewSet=build_viewset(StudentProfile)
TutorProfileViewSet=build_viewset(TutorProfile,True)
TutorGroupViewSet=build_viewset(TutorGroup,True)
SurveyViewSet=build_viewset(Survey)
QuestionViewSet=build_viewset(Question)
SubmissionViewSet=build_viewset(Submission)
AnswerViewSet=build_viewset(Answer)
ApplicationViewSet=build_viewset(Application)
StartupProjectViewSet=build_viewset(StartupProject)
SocialPostViewSet=build_viewset(SocialPost)
PostCommentViewSet=build_viewset(PostComment)
NotificationViewSet=build_viewset(Notification)
ActivityLogViewSet=build_viewset(ActivityLog,True)
ConversationViewSet=build_viewset(Conversation)
MessageViewSet=build_viewset(Message)
