import io
import tempfile

from PIL import Image
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .models import SocialPost


class CreativeActivityGalleryTests(TestCase):
    def setUp(self):
        self.media_dir = tempfile.TemporaryDirectory()
        self.settings_override = override_settings(MEDIA_ROOT=self.media_dir.name)
        self.settings_override.enable()
        self.addCleanup(self.settings_override.disable)
        self.addCleanup(self.media_dir.cleanup)

        user_model = get_user_model()
        self.author = user_model.objects.create_user(
            username="creative_author", password="StrongTestPass123!", role="student"
        )
        self.viewer = user_model.objects.create_user(
            username="creative_viewer", password="StrongTestPass123!", role="student"
        )
        self.client = APIClient()
        self.client.force_authenticate(self.author)

    def png_upload(self, name):
        buffer = io.BytesIO()
        Image.new("RGB", (16, 16), color="purple").save(buffer, format="PNG")
        return SimpleUploadedFile(name, buffer.getvalue(), content_type="image/png")

    def test_student_can_publish_activity_with_five_images(self):
        payload = {
            "title": "Dasturlash olimpiadasi",
            "category": "Ilmiy faoliyat",
            "content": "Respublika bosqichidagi ishtirok",
            "image": self.png_upload("one.png"),
            "image_2": self.png_upload("two.png"),
            "image_3": self.png_upload("three.png"),
            "image_4": self.png_upload("four.png"),
            "image_5": self.png_upload("five.png"),
        }
        response = self.client.post("/api/posts/", payload, format="multipart")
        self.assertEqual(response.status_code, 201, response.data)
        post = SocialPost.objects.get(title="Dasturlash olimpiadasi")
        self.assertEqual(sum(bool(getattr(post, field)) for field in (
            "image", "image_2", "image_3", "image_4", "image_5"
        )), 5)

    def test_other_student_can_view_published_activity_and_its_gallery(self):
        post = SocialPost.objects.create(
            author=self.author,
            title="Ochiq faoliyat",
            content="Barcha talabalar uchun",
            image=self.png_upload("public-one.png"),
            image_2=self.png_upload("public-two.png"),
        )
        self.client.force_authenticate(self.viewer)
        response = self.client.get("/api/posts/")
        self.assertEqual(response.status_code, 200)
        posts = response.data.get("results", response.data)
        item = next(value for value in posts if value["id"] == post.id)
        self.assertTrue(item["image"])
        self.assertTrue(item["image_2"])

    def test_activity_image_over_five_mb_is_rejected(self):
        response = self.client.post(
            "/api/posts/",
            {
                "title": "Hajmi katta",
                "content": "Noto‘g‘ri rasm",
                "image": SimpleUploadedFile(
                    "oversized.png",
                    b"x" * (5 * 1024 * 1024 + 1),
                    content_type="image/png",
                ),
            },
            format="multipart",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("image", response.data)

    def test_another_student_cannot_edit_activity_gallery(self):
        post = SocialPost.objects.create(
            author=self.author, title="Himoyalangan", content="Post"
        )
        self.client.force_authenticate(self.viewer)
        response = self.client.patch(
            f"/api/posts/{post.id}/",
            {"image": self.png_upload("unauthorized.png")},
            format="multipart",
        )
        self.assertEqual(response.status_code, 403)
        post.refresh_from_db()
        self.assertFalse(post.image)
