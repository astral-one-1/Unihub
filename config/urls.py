from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.shortcuts import redirect
from config.health import health
from apps.api_urls import router
from apps.accounts.views import login_view, role_page

urlpatterns = [
    path("", lambda request: redirect("login"), name="home"),
    path("login.html", login_view, name="frontend_login"),
    path("admin/<str:page>.html", role_page, {"role": "admin"}, name="admin_frontend_page"),
    path("tutor/<str:page>.html", role_page, {"role": "tutor"}, name="tutor_frontend_page"),
    path("student/<str:page>.html", role_page, {"role": "student"}, name="student_frontend_page"),
    path("health/", health, name="health"),
    path("django-admin/", admin.site.urls),
    path("api-auth/", include("rest_framework.urls")),
    path("accounts/", include("apps.accounts.urls")),
    path("api/", include(router.urls)),
    path("reports/", include("apps.reports.urls")),
]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
