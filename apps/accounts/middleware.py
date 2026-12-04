from django.http import JsonResponse
from django.shortcuts import redirect


class ForcePasswordChangeMiddleware:
    """
    First-login password reset gate. Static assets and the password-change
    endpoint remain reachable; API clients receive JSON 403 instead of HTML.
    """
    EXEMPT_PREFIXES = (
        "/accounts/password-change/",
        "/accounts/logout/",
        "/static/",
        "/media/",
    )

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_view(self, request, view_func, view_args, view_kwargs):
        user = getattr(request, "user", None)
        if not user or not user.is_authenticated or not getattr(user, "must_change_password", False):
            return None
        if request.path.startswith(self.EXEMPT_PREFIXES):
            return None
        if request.path.startswith("/api/"):
            return JsonResponse(
                {"detail": "Davom etishdan oldin parolingizni yangilang.",
                 "password_change_required": True},
                status=403,
            )
        return redirect("password_change")
