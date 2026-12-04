from django.contrib import messages
from django.contrib.auth import login, logout, update_session_auth_hash
from django.contrib.auth.forms import SetPasswordForm
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse, HttpResponseNotAllowed
from django.shortcuts import render, redirect
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_POST
from django.urls import reverse
from PIL import Image, UnidentifiedImageError
from .forms import UniHubLoginForm
from apps.students.models import StudentProfile

ROLE_PAGES = {
    "admin": {"dashboard", "students", "tutors", "groups", "reports", "activity", "settings"},
    "tutor": {"dashboard", "students", "groups", "surveys", "applications", "reports", "chat", "profile"},
    "student": {"dashboard", "surveys", "chat", "feed", "social", "settings", "startups", "group", "profile"},
}

def frontend_user_payload(user):
    data = {
        "id": str(user.pk),
        "username": user.username,
        "role": "admin" if user.is_superuser else user.role,
        "full_name": user.full_name or user.get_full_name() or user.username,
        "email": user.email,
        "phone": user.phone,
        "avatar": user.avatar.url if user.avatar else "",
        "avatar_border_color": user.avatar_border_color,
        "status": "active" if user.is_active else "inactive",
        "must_change_password": user.must_change_password,
    }
    if user.role == "student":
        profile = getattr(user, "student_profile", None)
        if profile:
            data.update({
                "student_id_num": profile.student_number,
                "course": profile.course,
                "gpa": float(profile.gpa) if profile.gpa is not None else None,
                "group_id": str(profile.group_id),
                "group_name": profile.group.name,
                "direction": profile.group.direction.name,
                "faculty": profile.group.direction.department.faculty.name,
                "skills": profile.skills,
                "achievements": profile.achievements,
                "group_tutor": None,
                "classmates": [],
            })
            # Talaba faqat o'z guruhidagi tyutor va kursdoshlarini ko'radi.
            assignment = profile.group.tutor_assignments.select_related("tutor__user").filter(
                tutor__user__is_active=True
            ).order_by("-is_primary", "assigned_at").first()
            if assignment:
                tutor_user = assignment.tutor.user
                data["group_tutor"] = {
                    "id": str(tutor_user.pk),
                    "full_name": tutor_user.full_name or tutor_user.username,
                    "username": tutor_user.username,
                    "position": assignment.tutor.position,
                    "avatar": tutor_user.avatar.url if tutor_user.avatar else "",
                    "avatar_border_color": tutor_user.avatar_border_color,
                }
            classmates = StudentProfile.objects.filter(
                group_id=profile.group_id
            ).exclude(user_id=user.pk).select_related("user").order_by("user__full_name")
            data["classmates"] = [{
                "id": str(item.user_id),
                "full_name": item.user.full_name or item.user.username,
                "username": item.user.username,
                "student_id_num": item.student_number,
                "course": item.course,
                "bio": item.user.bio,
                "avatar": item.user.avatar.url if item.user.avatar else "",
                "avatar_border_color": item.user.avatar_border_color,
            } for item in classmates]
    elif user.role == "tutor":
        profile = getattr(user, "tutor_profile", None)
        if profile:
            data.update({
                "position": profile.position,
                "faculty": profile.faculty.name if profile.faculty else "",
                "assigned_groups": list(profile.assignments.values_list("group_id", flat=True)),
            })
    return data

@ensure_csrf_cookie
def login_view(request):
    if request.user.is_authenticated:
        return redirect("password_change" if request.user.must_change_password else "dashboard")
    form = UniHubLoginForm(request, data=request.POST or None)
    if request.method == "POST" and form.is_valid():
        user = form.get_user()
        if not user.is_active:
            messages.error(request, "Hisob faol emas. Administratorga murojaat qiling.")
        elif user.role not in ROLE_PAGES:
            messages.error(request, "Hisob uchun ruxsat etilgan rol belgilanmagan.")
        else:
            login(request, user)
            return redirect("password_change" if user.must_change_password else "dashboard")
    return render(request, "accounts/login.html", {"form": form})

@login_required
def dashboard(request):
    if request.user.must_change_password:
        return redirect("password_change")
    role = "admin" if request.user.is_superuser else request.user.role
    if role not in ROLE_PAGES:
        logout(request)
        return redirect("login")
    return redirect(f"/{role}/dashboard.html")

@login_required
def role_page(request, role, page):
    if request.user.must_change_password:
        return redirect("password_change")
    effective_role = "admin" if request.user.is_superuser else request.user.role
    if role != effective_role:
        return redirect(f"/{effective_role}/dashboard.html")
    if page not in ROLE_PAGES.get(role, set()):
        return redirect(f"/{role}/dashboard.html")
    template = f"frontend/{role}/{page}.html"
    return render(request, template, {"frontend_user": frontend_user_payload(request.user)})

@require_POST
def logout_view(request):
    logout(request)
    return redirect("login")

@login_required
def me_view(request):
    return JsonResponse(frontend_user_payload(request.user))


AVATAR_BORDER_COLORS = {
    "#FF1744", "#F50057", "#D500F9", "#651FFF", "#3D5AFE",
    "#2979FF", "#00B0FF", "#00E5FF", "#00BFA5", "#00E676",
    "#76FF03", "#C6FF00", "#FFEA00", "#FFC400", "#FF9100",
    "#FF3D00", "#FF6D00", "#AEEA00", "#E040FB", "#7C4DFF",
}

@login_required
@require_POST
def avatar_color_view(request):
    import json
    try:
        payload = json.loads(request.body or "{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({"detail": "Noto‘g‘ri JSON ma’lumot."}, status=400)
    color = str(payload.get("color", "")).upper()
    if color and color not in AVATAR_BORDER_COLORS:
        return JsonResponse({"detail": "Ruxsat etilmagan rang."}, status=400)
    request.user.avatar_border_color = color
    request.user.save(update_fields=["avatar_border_color"])
    return JsonResponse({"avatar_border_color": color})


@login_required
@require_POST
def avatar_upload_view(request):
    upload = request.FILES.get("avatar")
    if not upload:
        return JsonResponse({"detail": "Rasm fayli tanlanmagan."}, status=400)
    if upload.size > 5 * 1024 * 1024:
        return JsonResponse({"detail": "Rasm hajmi 5 MB dan oshmasligi kerak."}, status=400)
    if upload.content_type not in ("image/jpeg", "image/png", "image/webp"):
        return JsonResponse({"detail": "Faqat JPG, PNG yoki WEBP formatidagi rasm qabul qilinadi."}, status=400)
    try:
        image = Image.open(upload)
        image.verify()
        if image.format not in ("JPEG", "PNG", "WEBP"):
            raise ValueError("Unsupported image format")
    except (UnidentifiedImageError, OSError, ValueError):
        return JsonResponse({"detail": "Yuklangan fayl haqiqiy rasm emas."}, status=400)
    upload.seek(0)
    old_name = request.user.avatar.name if request.user.avatar else ""
    request.user.avatar.save(upload.name, upload, save=True)
    avatar_url = request.build_absolute_uri(request.user.avatar.url)
    if old_name and old_name != request.user.avatar.name:
        request.user.avatar.storage.delete(old_name)
    return JsonResponse({"avatar": avatar_url, "detail": "Profil rasmi muvaffaqiyatli yangilandi."})



@login_required
def password_change_view(request):
    if not request.user.must_change_password:
        return redirect("dashboard")

    form = SetPasswordForm(request.user, request.POST or None)
    if request.method == "POST" and form.is_valid():
        user = form.save()
        user.must_change_password = False
        user.save(update_fields=["password", "must_change_password"])
        update_session_auth_hash(request, user)
        messages.success(request, "Parolingiz muvaffaqiyatli yangilandi. UniHub’ga xush kelibsiz!")
        return redirect("dashboard")

    return render(request, "accounts/password_change.html", {"form": form})
