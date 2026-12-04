import io
import tempfile

from PIL import Image
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .models import StartupProject


class StartupImageTests(TestCase):
    def setUp(self):
        self.media_dir = tempfile.TemporaryDirectory()
        self.settings_override = override_settings(MEDIA_ROOT=self.media_dir.name)
        self.settings_override.enable()
        self.addCleanup(self.settings_override.disable)
        self.addCleanup(self.media_dir.cleanup)

        user_model = get_user_model()
        self.owner = user_model.objects.create_user(
            username="startup_owner", password="StrongTestPass123!", role="student"
        )
        self.viewer = user_model.objects.create_user(
            username="startup_viewer", password="StrongTestPass123!", role="student"
        )
        self.client = APIClient()
        self.client.force_authenticate(self.owner)

    def png_upload(self, name="startup.png"):
        buffer = io.BytesIO()
        Image.new("RGB", (16, 16), color="blue").save(buffer, format="PNG")
        return SimpleUploadedFile(name, buffer.getvalue(), content_type="image/png")

    def test_student_can_create_startup_with_image(self):
        response = self.client.post(
            "/api/startups/",
            {
                "title": "UniHub demo",
                "summary": "Talabalar uchun loyiha",
                "description": "Startap tavsifi",
                "image": self.png_upload(),
            },
            format="multipart",
        )
        self.assertEqual(response.status_code, 201, response.data)
        project = StartupProject.objects.get(title="UniHub demo")
        self.assertTrue(project.image.name.startswith("startups/"))
        self.assertTrue(project.image.storage.exists(project.image.name))
        self.assertTrue(response.data["image"])

    def test_other_authenticated_student_can_see_startup_image(self):
        project = StartupProject.objects.create(
            title="Open startup",
            summary="Public project",
            owner=self.owner,
            image=self.png_upload(),
        )
        project.members.add(self.owner)

        self.client.force_authenticate(self.viewer)
        response = self.client.get("/api/startups/")

        self.assertEqual(response.status_code, 200)
        projects = response.data.get("results", response.data)
        result = next(item for item in projects if item["id"] == project.id)
        self.assertTrue(result["image"].endswith(project.image.url))

    def test_owner_can_replace_startup_image(self):
        project = StartupProject.objects.create(
            title="Image update",
            summary="Project",
            owner=self.owner,
        )
        response = self.client.patch(
            f"/api/startups/{project.id}/",
            {"image": self.png_upload("replacement.png")},
            format="multipart",
        )
        self.assertEqual(response.status_code, 200, response.data)
        project.refresh_from_db()
        self.assertTrue(project.image.name.startswith("startups/"))
        self.assertTrue(project.image.storage.exists(project.image.name))

    def test_other_student_cannot_replace_startup_image(self):
        project = StartupProject.objects.create(
            title="Protected image",
            summary="Project",
            owner=self.owner,
        )
        self.client.force_authenticate(self.viewer)
        response = self.client.patch(
            f"/api/startups/{project.id}/",
            {"image": self.png_upload("unauthorized.png")},
            format="multipart",
        )
        self.assertEqual(response.status_code, 403)
        project.refresh_from_db()
        self.assertFalse(project.image)

    def test_upload_rejects_invalid_image_content(self):
        response = self.client.post(
            "/api/startups/",
            {
                "title": "Too large",
                "summary": "Too large image",
                "image": SimpleUploadedFile(
                    "large.png", b"x" * (5 * 1024 * 1024 + 1), content_type="image/png"
                ),
            },
            format="multipart",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("image", response.data)
