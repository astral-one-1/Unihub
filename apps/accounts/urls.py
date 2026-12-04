from django.urls import path
from . import views

urlpatterns = [
    path("login/", views.login_view, name="login"),
    path("password-change/", views.password_change_view, name="password_change"),
    path("logout/", views.logout_view, name="logout"),
    path("dashboard/", views.dashboard, name="dashboard"),
    path("me/", views.me_view, name="current_user"),
    path("avatar-color/", views.avatar_color_view, name="avatar_color"),
    path("avatar/", views.avatar_upload_view, name="avatar_upload"),
]
