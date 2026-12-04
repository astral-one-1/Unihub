from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.applications.models import Application
from apps.chat.models import Conversation, Message
from apps.notifications.models import Notification
from apps.students.models import StudentProfile
from apps.university.models import Faculty, Department, Direction, StudentGroup


class ApiAccessScopeTests(TestCase):
    def setUp(self):
        faculty = Faculty.objects.create(name="Test fakulteti")
        department = Department.objects.create(faculty=faculty, name="Test kafedrasi")
        direction = Direction.objects.create(
            department=department, name="Software Engineering"
        )
        self.group = StudentGroup.objects.create(
            direction=direction, name="109-guruh", academic_year="2026-2027"
        )

        self.student_user = User.objects.create_user(
            username="student_one", password="TestPassword123!", role=User.Role.STUDENT
        )
        self.other_student_user = User.objects.create_user(
            username="student_two", password="TestPassword123!", role=User.Role.STUDENT
        )
        self.student = StudentProfile.objects.create(
            user=self.student_user, group=self.group, student_number="TEST-001"
        )
        self.other_student = StudentProfile.objects.create(
            user=self.other_student_user, group=self.group, student_number="TEST-002"
        )

        self.tutor = User.objects.create_user(
            username="tutor_one", password="TestPassword123!", role=User.Role.TUTOR
        )
        self.other_tutor = User.objects.create_user(
            username="tutor_two", password="TestPassword123!", role=User.Role.TUTOR
        )

        self.client = APIClient()

    def test_student_only_sees_own_applications(self):
        own = Application.objects.create(student=self.student, title="Mening arizam")
        Application.objects.create(student=self.other_student, title="Boshqa ariza")

        self.client.force_authenticate(self.student_user)
        response = self.client.get("/api/applications/")

        self.assertEqual(response.status_code, 200)
        items = response.data.get("results", response.data) if isinstance(response.data, dict) else response.data
        returned_ids = {item["id"] for item in items}
        self.assertEqual(returned_ids, {own.id})

    def test_student_cannot_spoof_application_owner_or_status(self):
        self.client.force_authenticate(self.student_user)
        response = self.client.post(
            "/api/applications/",
            {
                "student": self.other_student.id,
                "title": "Yangi ariza",
                "status": Application.Status.APPROVED,
                "tutor_comment": "Soxta tasdiq",
                "assigned_tutor": self.other_tutor.id,
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        application = Application.objects.get(pk=response.data["id"])
        self.assertEqual(application.student, self.student)
        self.assertEqual(application.status, Application.Status.SUBMITTED)
        self.assertEqual(application.assigned_tutor, None)
        self.assertEqual(application.tutor_comment, "")

    def test_tutor_only_sees_assigned_applications(self):
        assigned = Application.objects.create(
            student=self.student, assigned_tutor=self.tutor, title="Biriktirilgan"
        )
        Application.objects.create(
            student=self.other_student, assigned_tutor=self.other_tutor, title="Boshqa"
        )

        self.client.force_authenticate(self.tutor)
        response = self.client.get("/api/applications/")

        self.assertEqual(response.status_code, 200)
        items = response.data.get("results", response.data) if isinstance(response.data, dict) else response.data
        self.assertEqual({item["id"] for item in items}, {assigned.id})

    def test_notifications_are_private_to_recipient(self):
        own = Notification.objects.create(
            recipient=self.student_user, title="Mening bildirishnomam"
        )
        Notification.objects.create(
            recipient=self.other_student_user, title="Boshqa bildirishnoma"
        )

        self.client.force_authenticate(self.student_user)
        response = self.client.get("/api/notifications/")

        self.assertEqual(response.status_code, 200)
        items = response.data.get("results", response.data) if isinstance(response.data, dict) else response.data
        self.assertEqual({item["id"] for item in items}, {own.id})

    def test_messages_are_limited_to_conversation_participants(self):
        own_conversation = Conversation.objects.create(title="Mening suhbatim")
        own_conversation.participants.add(self.student_user, self.tutor)
        own_message = Message.objects.create(
            conversation=own_conversation, sender=self.tutor, body="Salom"
        )

        private_conversation = Conversation.objects.create(title="Boshqa suhbat")
        private_conversation.participants.add(self.other_student_user, self.other_tutor)
        Message.objects.create(
            conversation=private_conversation,
            sender=self.other_tutor,
            body="Maxfiy xabar",
        )

        self.client.force_authenticate(self.student_user)
        response = self.client.get("/api/messages/")

        self.assertEqual(response.status_code, 200)
        items = response.data.get("results", response.data) if isinstance(response.data, dict) else response.data
        self.assertEqual({item["id"] for item in items}, {own_message.id})

    def test_user_cannot_send_message_as_another_user(self):
        conversation = Conversation.objects.create(title="Suhbat")
        conversation.participants.add(self.student_user, self.tutor)

        self.client.force_authenticate(self.student_user)
        response = self.client.post(
            "/api/messages/",
            {
                "conversation": conversation.id,
                "sender": self.tutor.id,
                "body": "Salom",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        message = Message.objects.get(pk=response.data["id"])
        self.assertEqual(message.sender, self.student_user)
