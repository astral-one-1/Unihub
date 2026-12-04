from rest_framework import serializers, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction, models
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework.permissions import IsAuthenticated, BasePermission
from rest_framework.exceptions import PermissionDenied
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
from apps.accounts.models import User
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


class SurveyQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ("id", "label", "kind", "options", "required", "order")
        read_only_fields = ("id",)


class SurveySerializer(serializers.ModelSerializer):
    questions = SurveyQuestionSerializer(many=True, required=False)
    target_groups = serializers.PrimaryKeyRelatedField(
        many=True, queryset=StudentGroup.objects.all(), required=False
    )
    created_by = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Survey
        fields = (
            "id", "title", "description", "category", "created_by",
            "target_groups", "status", "allow_edit_response", "starts_at",
            "ends_at", "created_at", "questions",
        )
        read_only_fields = ("id", "created_by", "created_at")

    @transaction.atomic
    def create(self, validated_data):
        questions = validated_data.pop("questions", [])
        target_groups = validated_data.pop("target_groups", [])
        creator = validated_data.pop("created_by", self.context["request"].user)
        survey = Survey.objects.create(created_by=creator, **validated_data)
        survey.target_groups.set(target_groups)
        for index, question in enumerate(questions):
            Question.objects.create(
                survey=survey, order=question.get("order", index), **{
                    key: value for key, value in question.items() if key != "order"
                }
            )
        return survey

    @transaction.atomic
    def update(self, instance, validated_data):
        questions = validated_data.pop("questions", None)
        instance = super().update(instance, validated_data)
        if questions is not None:
            instance.questions.all().delete()
            for index, question in enumerate(questions):
                Question.objects.create(
                    survey=instance, order=question.get("order", index), **{
                        key: value for key, value in question.items() if key != "order"
                    }
                )
        return instance


class SurveyViewSet(viewsets.ModelViewSet):
    serializer_class = SurveySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Survey.objects.prefetch_related("questions", "target_groups").select_related("created_by")
        if user.is_superuser or user.role == "admin":
            return queryset
        if user.role == "tutor":
            return queryset.filter(created_by=user)
        if user.role == "student":
            try:
                group_id = user.student_profile.group_id
            except Exception:
                return Survey.objects.none()
            return queryset.filter(status=Survey.Status.PUBLISHED, target_groups__id=group_id).distinct()
        return Survey.objects.none()

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [IsAuthenticated()]
        user = self.request.user
        if getattr(user, "is_authenticated", False) and (
            getattr(user, "is_superuser", False) or getattr(user, "role", None) in ("admin", "tutor")
        ):
            return [IsAuthenticated()]
        return [DenyAll()]

    def perform_create(self, serializer):
        user = self.request.user
        if user.role == "tutor":
            allowed = set(user_managed_group_ids(user) or [])
            selected = {group.pk for group in serializer.validated_data.get("target_groups", [])}
            if not selected or not selected.issubset(allowed):
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied("So‘rovnoma faqat sizga biriktirilgan guruhlarga yuborilishi mumkin.")
        serializer.save(created_by=user)

    def perform_update(self, serializer):
        user = self.request.user
        if user.role == "tutor":
            if serializer.instance.created_by_id != user.id:
                raise PermissionDenied("Siz faqat o‘zingiz yaratgan so‘rovnomani tahrirlay olasiz.")
            allowed = set(user_managed_group_ids(user) or [])
            selected_groups = serializer.validated_data.get("target_groups")
            if selected_groups is None:
                selected = set(serializer.instance.target_groups.values_list("pk", flat=True))
            else:
                selected = {group.pk for group in selected_groups}
            if not selected or not selected.issubset(allowed):
                raise PermissionDenied("So‘rovnoma faqat sizga biriktirilgan guruhlarga yuborilishi mumkin.")
        serializer.save()


class SubmissionAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ("id", "question", "text_value", "json_value")
        read_only_fields = ("id",)


class SubmissionSerializer(serializers.ModelSerializer):
    answers = SubmissionAnswerSerializer(many=True, required=False)
    student_name = serializers.CharField(source="student.user.full_name", read_only=True)
    student_username = serializers.CharField(source="student.user.username", read_only=True)
    group_name = serializers.CharField(source="student.group.name", read_only=True)
    survey_title = serializers.CharField(source="survey.title", read_only=True)

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")
        if request and request.method in ("PUT", "PATCH"):
            # Reviewers may change only status/comment, never move a submission
            # to another survey/student or replace the student's answers.
            for name in ("survey", "student", "answers"):
                fields[name].read_only = True
        if request and request.method == "POST":
            fields["status"].read_only = True
            fields["tutor_comment"].read_only = True
        return fields

    class Meta:
        model = Submission
        fields = (
            "id", "survey", "survey_title", "student", "student_name",
            "student_username", "group_name", "submitted_at", "status",
            "tutor_comment", "answers",
        )
        read_only_fields = (
            "id", "student", "student_name", "student_username",
            "group_name", "survey_title", "submitted_at",
        )

    def validate(self, attrs):
        request = self.context.get("request")
        if request and request.method == "POST":
            # Talaba yuborayotgan javobning holati va tyutor izohini o'zi belgilay olmaydi.
            attrs.pop("status", None)
            attrs.pop("tutor_comment", None)
            survey = attrs.get("survey")
            if not survey or survey.status != Survey.Status.PUBLISHED:
                raise serializers.ValidationError({"survey": "Bu so‘rovnoma hozir ochiq emas."})
            try:
                student = request.user.student_profile
            except Exception:
                raise serializers.ValidationError("Talaba profili topilmadi.")
            if not survey.target_groups.filter(pk=student.group_id).exists():
                raise serializers.ValidationError({"survey": "Bu so‘rovnoma sizning guruhingiz uchun emas."})
            if Submission.objects.filter(survey=survey, student=student).exists():
                raise serializers.ValidationError({"survey": "Siz bu so‘rovnomaga avval javob yuborgansiz."})
            question_ids = set(survey.questions.values_list("id", flat=True))
            for answer in attrs.get("answers", []):
                if answer["question"].id not in question_ids:
                    raise serializers.ValidationError({"answers": "Javobda boshqa so‘rovnoma savoli ko‘rsatilgan."})
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        answers = validated_data.pop("answers", [])
        student = self.context["request"].user.student_profile
        submission = Submission.objects.create(student=student, **validated_data)
        for answer in answers:
            Answer.objects.create(submission=submission, **answer)
        return submission


class SubmissionViewSet(viewsets.ModelViewSet):
    serializer_class = SubmissionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Submission.objects.select_related(
            "survey", "student", "student__user", "student__group"
        ).prefetch_related("answers", "survey__questions")
        if user.is_superuser or user.role == "admin":
            return queryset
        if user.role == "tutor":
            return queryset.filter(survey__created_by=user)
        if user.role == "student":
            try:
                return queryset.filter(student=user.student_profile)
            except Exception:
                return Submission.objects.none()
        return Submission.objects.none()

    def get_permissions(self):
        user = self.request.user
        role = getattr(user, "role", None)
        is_admin = getattr(user, "is_superuser", False) or role == "admin"
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [IsAuthenticated()]
        if self.request.method == "POST" and role == "student":
            return [IsAuthenticated()]
        if self.request.method in ("PATCH", "PUT") and (is_admin or role == "tutor"):
            return [IsAuthenticated()]
        return [DenyAll()]

    def perform_update(self, serializer):
        user = self.request.user
        if user.role == "tutor" and serializer.instance.survey.created_by_id != user.id:
            raise PermissionDenied("Siz faqat o‘zingizning so‘rovnomangiz javoblarini ko‘ra olasiz.")
        serializer.save()


FacultyViewSet=build_viewset(Faculty,True)
DepartmentViewSet=build_viewset(Department,True)
DirectionViewSet=build_viewset(Direction,True)
class StudentGroupViewSet(ScopedViewSet):
    serializer_class = serializer_for(StudentGroup)

    def get_queryset(self):
        user = self.request.user
        queryset = StudentGroup.objects.select_related(
            "direction",
            "direction__department",
            "direction__department__faculty",
        )

        # Administratorlar barcha guruhlarni ko'radi.
        if user.is_superuser or user.role == "admin":
            return queryset

        # Tyutor faqat o'ziga biriktirilgan guruhlarni ko'radi.
        if user.role == "tutor":
            return queryset.filter(
                tutor_assignments__tutor__user=user
            ).distinct()

        # Boshqa rollarga guruhlar ro'yxati berilmaydi.
        return StudentGroup.objects.none()

    def get_permissions(self):
        # O'qish: autentifikatsiyadan o'tgan foydalanuvchi,
        # lekin queryset faqat ruxsat etilgan guruhlarni qaytaradi.
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [IsAuthenticated()]

        # Yaratish/o'zgartirish/o'chirish faqat administratorga.
        return [IsAuthenticated(), IsUniHubAdmin()]
class StudentAccountSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username")
    password = serializers.CharField(write_only=True, required=False, trim_whitespace=False)
    full_name = serializers.CharField(source="user.full_name")
    email = serializers.EmailField(source="user.email", required=False, allow_blank=True)
    phone = serializers.CharField(source="user.phone", required=False, allow_blank=True)
    avatar = serializers.SerializerMethodField()
    avatar_border_color = serializers.CharField(source="user.avatar_border_color", read_only=True)

    def get_avatar(self, obj):
        request = self.context.get("request")
        if not obj.user.avatar:
            return ""
        url = obj.user.avatar.url
        return request.build_absolute_uri(url) if request else url

    class Meta:
        model = StudentProfile
        fields = (
            "id", "username", "password", "full_name", "email", "phone", "avatar", "avatar_border_color",
            "group", "student_number", "course", "gpa", "skills",
            "achievements", "is_group_leader", "enrollment_date",
        )
        read_only_fields = ("id",)

    def validate_username(self, value):
        users = User.objects.filter(username=value)
        if self.instance:
            users = users.exclude(pk=self.instance.user_id)
        if users.exists():
            raise serializers.ValidationError("Bu login band. Boshqa login tanlang.")
        return value

    def validate(self, attrs):
        request = self.context.get("request")
        user = getattr(request, "user", None)
        group = attrs.get("group", getattr(self.instance, "group", None))

        if self.instance is None and not attrs.get("password"):
            raise serializers.ValidationError({"password": "Yangi talaba uchun parol kiritish shart."})

        if user and user.role == "tutor":
            allowed = user_managed_group_ids(user) or []
            if not group or group.id not in allowed:
                raise serializers.ValidationError({
                    "group": "Siz faqat o'zingizga biriktirilgan guruhga talaba qo'sha olasiz."
                })

        password = attrs.get("password")
        if password:
            user_data = attrs.get("user", {})
            target_user = self.instance.user if self.instance else User(
                username=user_data.get("username", ""),
                full_name=user_data.get("full_name", ""),
            )
            # New student accounts receive the administrator's temporary shared password.
            # Their first login is gated and requires a strong personal password.
            if self.instance is not None:
                try:
                    validate_password(password, user=target_user)
                except DjangoValidationError as exc:
                    raise serializers.ValidationError({"password": list(exc.messages)})
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        user_data = validated_data.pop("user", {})
        username = user_data["username"]
        password = validated_data.pop("password")
        full_name = user_data["full_name"]
        email = user_data.get("email", "")
        phone = user_data.get("phone", "")

        account = User(
            username=username,
            full_name=full_name,
            email=email,
            phone=phone,
            role=User.Role.STUDENT,
            is_active=True,
            must_change_password=True,
        )
        account.set_password(password)
        account.save()
        return StudentProfile.objects.create(user=account, **validated_data)

    @transaction.atomic
    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        password = validated_data.pop("password", None)
        for field, value in user_data.items():
            setattr(instance.user, field, value)
        if password:
            instance.user.set_password(password)
            instance.user.must_change_password = True
        update_fields = list(user_data.keys())
        if password:
            update_fields.extend(["password", "must_change_password"])
        if update_fields:
            instance.user.save(update_fields=update_fields)

        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()
        return instance


class StudentProfileViewSet(viewsets.ModelViewSet):
    serializer_class = StudentAccountSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = StudentProfile.objects.select_related(
            "user",
            "group",
            "group__direction",
            "group__direction__department",
            "group__direction__department__faculty",
        )
        if user.is_superuser or user.role == "admin":
            return queryset
        if user.role == "tutor":
            return queryset.filter(
                group__tutor_assignments__tutor__user=user
            ).distinct()
        if user.role == "student":
            return queryset.filter(user=user)
        return StudentProfile.objects.none()

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [IsAuthenticated()]
        user = self.request.user
        if getattr(user, "is_authenticated", False) and (
            user.is_superuser or getattr(user, "role", None) in ("admin", "tutor")
        ):
            return [IsAuthenticated()]
        return [DenyAll()]

    def perform_destroy(self, instance):
        # Profil o'chirilganda unga tegishli login akkaunti ham o'chadi.
        instance.user.delete()


class TutorAccountSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(read_only=True)
    username = serializers.CharField(source="user.username")
    full_name = serializers.CharField(source="user.full_name")
    email = serializers.EmailField(source="user.email", required=False, allow_blank=True)
    phone = serializers.CharField(source="user.phone", required=False, allow_blank=True)
    avatar = serializers.SerializerMethodField()
    avatar_border_color = serializers.CharField(source="user.avatar_border_color", read_only=True)
    password = serializers.CharField(write_only=True, required=False, trim_whitespace=False)
    status = serializers.SerializerMethodField()
    is_active = serializers.BooleanField(source="user.is_active", write_only=True, required=False)

    class Meta:
        model = TutorProfile
        fields = ("id", "username", "full_name", "email", "phone", "avatar", "avatar_border_color", "position", "password", "status", "is_active")

    def get_avatar(self, obj):
        request = self.context.get("request")
        if not obj.user.avatar:
            return ""
        url = obj.user.avatar.url
        return request.build_absolute_uri(url) if request else url

    def get_status(self, obj):
        return "active" if obj.user.is_active else "inactive"

    def validate_username(self, value):
        users = User.objects.filter(username=value)
        if self.instance:
            users = users.exclude(pk=self.instance.user_id)
        if users.exists():
            raise serializers.ValidationError("Bu login band. Boshqa login tanlang.")
        return value

    def validate(self, attrs):
        if self.instance is None and not attrs.get("password"):
            raise serializers.ValidationError({"password": "Yangi tyutor uchun parol kiritish shart."})
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        user_data = validated_data.pop("user", {})
        password = validated_data.pop("password")
        user = User(
            username=user_data["username"],
            full_name=user_data["full_name"],
            email=user_data.get("email", ""),
            phone=user_data.get("phone", ""),
            role=User.Role.TUTOR,
            is_active=True,
        )
        try:
            validate_password(password, user=user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)})
        user.set_password(password)
        user.save()
        return TutorProfile.objects.create(user=user, **validated_data)

    @transaction.atomic
    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        password = validated_data.pop("password", None)
        for field, value in user_data.items():
            setattr(instance.user, field, value)
        if password:
            try:
                validate_password(password, user=instance.user)
            except DjangoValidationError as exc:
                raise serializers.ValidationError({"password": list(exc.messages)})
            instance.user.set_password(password)
        instance.user.save()
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()
        return instance


class TutorProfileViewSet(viewsets.ModelViewSet):
    queryset = TutorProfile.objects.select_related("user").all().order_by("user__full_name")
    serializer_class = TutorAccountSerializer
    permission_classes = [IsAuthenticated, IsUniHubAdmin]
class ApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = "__all__"
        read_only_fields = ("created_at", "updated_at")

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")
        user = getattr(request, "user", None)
        if not user or not (user.is_superuser or user.role == "admin"):
            fields["student"].read_only = True
            fields["assigned_tutor"].read_only = True
        if user and user.role == "student":
            fields["status"].read_only = True
            fields["tutor_comment"].read_only = True
        return fields


class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Application.objects.select_related(
            "student", "student__user", "student__group", "assigned_tutor"
        ).order_by("-created_at", "-pk")
        if user.is_superuser or user.role == "admin":
            return queryset
        if user.role == "student":
            try:
                return queryset.filter(student=user.student_profile)
            except StudentProfile.DoesNotExist:
                return queryset.none()
        if user.role == "tutor":
            # Tutor faqat o'ziga biriktirilgan arizalarni ko'radi.
            return queryset.filter(assigned_tutor=user)
        return queryset.none()

    def get_permissions(self):
        user = self.request.user
        role = getattr(user, "role", None)
        is_admin = getattr(user, "is_superuser", False) or role == "admin"
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [IsAuthenticated()]
        if self.request.method == "POST" and role == "student":
            return [IsAuthenticated()]
        if self.request.method in ("PUT", "PATCH") and (is_admin or role == "tutor"):
            return [IsAuthenticated()]
        if self.request.method == "DELETE" and is_admin:
            return [IsAuthenticated()]
        return [DenyAll()]

    def perform_create(self, serializer):
        user = self.request.user
        try:
            student = user.student_profile
        except StudentProfile.DoesNotExist:
            raise PermissionDenied("Arizani faqat talaba yuborishi mumkin.")
        serializer.save(student=student, status=Application.Status.SUBMITTED,
                        assigned_tutor=None, tutor_comment="")


class StartupProjectSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, allow_null=True)

    def get_fields(self):
        fields = super().get_fields()
        # Membership changes must go through the dedicated join endpoint.
        fields["members"].read_only = True
        return fields

    def validate_image(self, image):
        if image and image.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("Startap rasmi 5 MB dan oshmasligi kerak.")
        if image and getattr(image, "image", None) and image.image.format not in ("JPEG", "PNG", "WEBP"):
            raise serializers.ValidationError("Faqat JPG, PNG yoki WEBP formatidagi rasm qabul qilinadi.")
        return image

    class Meta:
        model = StartupProject
        fields = "__all__"
        read_only_fields = ("owner", "created_at")


class StartupProjectViewSet(viewsets.ModelViewSet):
    serializer_class = StartupProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = StartupProject.objects.prefetch_related("members").filter(
            models.Q(is_public=True) | models.Q(owner=user) | models.Q(members=user)
        )
        return queryset.distinct()

    def get_permissions(self):
        user = self.request.user
        if self.request.method in ("GET", "HEAD", "OPTIONS", "POST", "PUT", "PATCH", "DELETE"):
            return [IsAuthenticated()]
        return [DenyAll()]

    def perform_create(self, serializer):
        if self.request.user.role != "student":
            raise PermissionDenied("Startapni faqat talabalar yaratishi mumkin.")
        project = serializer.save(owner=self.request.user)
        project.members.add(self.request.user)

    @action(detail=True, methods=["post"], url_path="join")
    def join(self, request, pk=None):
        if request.user.role != "student":
            raise PermissionDenied("Jamoaga faqat talabalar qo‘shilishi mumkin.")
        project = self.get_object()
        if project.owner_id == request.user.id:
            return Response(self.get_serializer(project).data)
        project.members.add(request.user)
        return Response(self.get_serializer(project).data)

    def perform_update(self, serializer):
        if not (self.request.user.is_superuser or
                self.request.user.role == "admin" or
                serializer.instance.owner_id == self.request.user.id):
            raise PermissionDenied("Faqat loyiha egasi loyihani tahrirlashi mumkin.")
        old_image = serializer.instance.image
        project = serializer.save()
        if old_image and old_image.name != (project.image.name if project.image else ""):
            old_image.storage.delete(old_image.name)

    def perform_destroy(self, instance):
        if not (self.request.user.is_superuser or
                self.request.user.role == "admin" or
                instance.owner_id == self.request.user.id):
            raise PermissionDenied("Faqat loyiha egasi loyihani o'chirishi mumkin.")
        instance.delete()


class SocialPostSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.full_name", read_only=True)
    GALLERY_FIELDS = ("image", "image_2", "image_3", "image_4", "image_5")

    class Meta:
        model = SocialPost
        fields = "__all__"
        read_only_fields = ("author", "created_at", "updated_at")

    def validate(self, attrs):
        for field_name in self.GALLERY_FIELDS:
            uploaded = attrs.get(field_name)
            if not uploaded:
                continue
            if uploaded.size > 5 * 1024 * 1024:
                raise serializers.ValidationError({field_name: "Har bir rasm 5 MB dan oshmasligi kerak."})
            image = getattr(uploaded, "image", None)
            if image and image.format not in ("JPEG", "PNG", "WEBP"):
                raise serializers.ValidationError({field_name: "Faqat JPG, PNG yoki WEBP rasmlar qabul qilinadi."})
        return attrs


class SocialPostViewSet(viewsets.ModelViewSet):
    serializer_class = SocialPostSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return SocialPost.objects.filter(
            models.Q(is_published=True) | models.Q(author=user)
        ).select_related("author").distinct()

    def perform_create(self, serializer):
        user = self.request.user
        if not (user.is_superuser or user.role in ("student", "admin")):
            raise PermissionDenied("Ijodiy faoliyatni faqat talabalar e’lon qilishi mumkin.")
        serializer.save(author=user)

    def perform_update(self, serializer):
        if not (self.request.user.is_superuser or
                self.request.user.role == "admin" or
                serializer.instance.author_id == self.request.user.id):
            raise PermissionDenied("Faqat post muallifi uni tahrirlashi mumkin.")
        serializer.save()

    def perform_destroy(self, instance):
        if not (self.request.user.is_superuser or
                self.request.user.role == "admin" or
                instance.author_id == self.request.user.id):
            raise PermissionDenied("Faqat post muallifi uni o'chirishi mumkin.")
        instance.delete()


class PostCommentSerializer(serializers.ModelSerializer):
    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")
        if request and request.method in ("PUT", "PATCH"):
            fields["post"].read_only = True
        return fields

    class Meta:
        model = PostComment
        fields = "__all__"
        read_only_fields = ("author", "created_at")


class PostCommentViewSet(viewsets.ModelViewSet):
    serializer_class = PostCommentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        visible_posts = SocialPost.objects.filter(
            models.Q(is_published=True) | models.Q(author=user)
        )
        return PostComment.objects.filter(post__in=visible_posts).select_related(
            "post", "author"
        )

    def perform_create(self, serializer):
        post = serializer.validated_data["post"]
        if not post.is_published and post.author_id != self.request.user.id:
            raise PermissionDenied("Bu postga izoh yozish mumkin emas.")
        serializer.save(author=self.request.user)

    def perform_update(self, serializer):
        if not (self.request.user.is_superuser or
                self.request.user.role == "admin" or
                serializer.instance.author_id == self.request.user.id):
            raise PermissionDenied("Faqat izoh muallifi uni tahrirlashi mumkin.")
        serializer.save()

    def perform_destroy(self, instance):
        if not (self.request.user.is_superuser or
                self.request.user.role == "admin" or
                instance.author_id == self.request.user.id):
            raise PermissionDenied("Faqat izoh muallifi uni o'chirishi mumkin.")
        instance.delete()


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = "__all__"
        read_only_fields = ("recipient", "title", "message", "url", "created_at")


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        return Notification.objects.filter(
            recipient=self.request.user
        ).order_by("-created_at")


class ConversationSerializer(serializers.ModelSerializer):
    participants = serializers.PrimaryKeyRelatedField(
        many=True, queryset=User.objects.filter(is_active=True), required=False
    )

    def validate_participants(self, participants):
        request = self.context.get("request")
        user = getattr(request, "user", None)
        if not user or not user.is_authenticated:
            raise serializers.ValidationError("Suhbat yaratish uchun tizimga kiring.")
        if len(participants) > 30:
            raise serializers.ValidationError("Bir suhbatda 30 nafardan ortiq ishtirokchi bo‘lishi mumkin emas.")

        peers = {participant.pk for participant in participants if participant.pk != user.pk}
        if not peers or user.is_superuser or user.role == "admin":
            return participants

        if user.role == "student":
            try:
                group_id = user.student_profile.group_id
            except Exception:
                raise serializers.ValidationError("Talaba guruhi aniqlanmadi.")
            allowed_users = User.objects.filter(
                models.Q(student_profile__group_id=group_id)
                | models.Q(tutor_profile__assignments__group_id=group_id),
                is_active=True,
            ).distinct()
        elif user.role == "tutor":
            group_ids = user_managed_group_ids(user) or []
            allowed_users = User.objects.filter(
                models.Q(student_profile__group_id__in=group_ids)
                | models.Q(tutor_profile__assignments__group_id__in=group_ids),
                is_active=True,
            ).distinct()
        else:
            allowed_users = User.objects.none()

        allowed_ids = set(allowed_users.values_list("pk", flat=True))
        if not peers.issubset(allowed_ids):
            raise serializers.ValidationError(
                "Suhbatga faqat siz bilan bir guruhdagi talabalar yoki biriktirilgan tyutorlarni qo‘shishingiz mumkin."
            )
        return participants

    class Meta:
        model = Conversation
        fields = ("id", "title", "participants", "created_at")
        read_only_fields = ("id", "created_at")

    @transaction.atomic
    def create(self, validated_data):
        participants = set(validated_data.pop("participants", []))
        participants.add(self.context["request"].user)
        conversation = Conversation.objects.create(**validated_data)
        conversation.participants.set(participants)
        return conversation


class ConversationViewSet(viewsets.ModelViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        return Conversation.objects.filter(
            participants=self.request.user
        ).distinct().prefetch_related("participants")


class MessageSerializer(serializers.ModelSerializer):
    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")
        if request and request.method in ("PUT", "PATCH"):
            fields["conversation"].read_only = True
        return fields

    class Meta:
        model = Message
        fields = "__all__"
        read_only_fields = ("sender", "read_by", "created_at")


class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        return Message.objects.filter(
            conversation__participants=self.request.user
        ).select_related("conversation", "sender").distinct()

    def perform_create(self, serializer):
        conversation = serializer.validated_data["conversation"]
        if not conversation.participants.filter(pk=self.request.user.pk).exists():
            raise PermissionDenied("Siz bu suhbat ishtirokchisi emassiz.")
        serializer.save(sender=self.request.user)

    def perform_update(self, serializer):
        if serializer.instance.sender_id != self.request.user.id:
            raise PermissionDenied("Faqat xabar muallifi uni tahrirlashi mumkin.")
        conversation = serializer.validated_data.get(
            "conversation", serializer.instance.conversation
        )
        if not conversation.participants.filter(pk=self.request.user.pk).exists():
            raise PermissionDenied("Siz bu suhbat ishtirokchisi emassiz.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.sender_id != self.request.user.id and not (
            self.request.user.is_superuser or self.request.user.role == "admin"
        ):
            raise PermissionDenied("Faqat xabar muallifi uni o'chirishi mumkin.")
        instance.delete()


class QuestionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = serializer_for(Question)
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Question.objects.select_related("survey")
        if user.is_superuser or user.role == "admin":
            return queryset
        if user.role == "tutor":
            return queryset.filter(survey__created_by=user)
        if user.role == "student":
            try:
                return queryset.filter(
                    survey__status=Survey.Status.PUBLISHED,
                    survey__target_groups__id=user.student_profile.group_id,
                ).distinct()
            except StudentProfile.DoesNotExist:
                return queryset.none()
        return queryset.none()


class AnswerViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = serializer_for(Answer)
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Answer.objects.select_related(
            "submission", "submission__student", "submission__survey", "question"
        )
        if user.is_superuser or user.role == "admin":
            return queryset
        if user.role == "tutor":
            return queryset.filter(submission__survey__created_by=user)
        if user.role == "student":
            try:
                return queryset.filter(submission__student=user.student_profile)
            except StudentProfile.DoesNotExist:
                return queryset.none()
        return queryset.none()


TutorGroupViewSet=build_viewset(TutorGroup,True)
ActivityLogViewSet = type(
    "ActivityLogViewSet",
    (viewsets.ReadOnlyModelViewSet,),
    {
        "queryset": ActivityLog.objects.select_related("actor").all(),
        "serializer_class": serializer_for(ActivityLog),
        "permission_classes": (IsAuthenticated, IsUniHubAdmin),
    },
)
