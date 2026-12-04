import io
import tempfile

from PIL import Image
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings


class StudentAvatarUploadTests(TestCase):
    def setUp(self):
        self.media_dir = tempfile.TemporaryDirectory()
        self.settings_override = override_settings(MEDIA_ROOT=self.media_dir.name)
        self.settings_override.enable()
        self.addCleanup(self.settings_override.disable)
        self.addCleanup(self.media_dir.cleanup)
        self.user = get_user_model().objects.create_user(
            username="avatar_student",
            password="StrongTestPass123!",
            role="student",
        )
        self.user.must_change_password = False
        self.user.save(update_fields=["must_change_password"])
        self.client.force_login(self.user)

    def png_upload(self):
        buffer = io.BytesIO()
        Image.new("RGB", (2, 2), color="red").save(buffer, format="PNG")
        return SimpleUploadedFile(
            "profile.png", buffer.getvalue(), content_type="image/png"
        )

    def test_student_can_upload_avatar(self):
        response = self.client.post(
            "/accounts/avatar/", {"avatar": self.png_upload()}
        )
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.avatar.name.startswith("avatars/"))
        self.assertTrue(self.user.avatar.storage.exists(self.user.avatar.name))
        self.assertTrue(response.json()["avatar"].endswith(self.user.avatar.url))

    def test_upload_rejects_non_image_file(self):
        upload = SimpleUploadedFile(
            "not-image.png", b"this is not an image", content_type="image/png"
        )
        response = self.client.post("/accounts/avatar/", {"avatar": upload})
        self.assertEqual(response.status_code, 400)
        self.assertFalse(self.user.avatar)

    def test_upload_requires_a_file(self):
        response = self.client.post("/accounts/avatar/", {})
        self.assertEqual(response.status_code, 400)



class FirstLoginPasswordChangeTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="first_login_student",
            password="shared-temporary-password",
            role="student",
        )
        self.assertTrue(self.user.must_change_password)
        self.client.force_login(self.user)

    def test_first_login_redirects_to_password_change(self):
        response = self.client.get("/student/dashboard.html")
        self.assertRedirects(response, "/accounts/password-change/")
        response = self.client.get("/accounts/password-change/")
        self.assertEqual(response.status_code, 200)

    def test_api_is_blocked_until_password_is_changed(self):
        response = self.client.get("/api/students/")
        self.assertEqual(response.status_code, 403)
        self.assertTrue(response.json()["password_change_required"])

    def test_weak_password_is_rejected(self):
        response = self.client.post("/accounts/password-change/", {
            "new_password1": "weakpass",
            "new_password2": "weakpass",
        })
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.must_change_password)
        self.assertTrue(self.user.check_password("shared-temporary-password"))

    def test_password_confirmation_must_match(self):
        response = self.client.post("/accounts/password-change/", {
            "new_password1": "UniHub#Secure2026",
            "new_password2": "UniHub#Secure2025",
        })
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.must_change_password)

    def test_valid_password_completes_first_login_setup(self):
        response = self.client.post("/accounts/password-change/", {
            "new_password1": "UniHub#Secure2026",
            "new_password2": "UniHub#Secure2026",
        })
        self.assertEqual(response.status_code, 302)
        self.user.refresh_from_db()
        self.assertFalse(self.user.must_change_password)
        self.assertTrue(self.user.check_password("UniHub#Secure2026"))
        self.assertNotEqual(self.user.password, "UniHub#Secure2026")
