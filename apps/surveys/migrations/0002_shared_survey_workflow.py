# Generated for shared survey storage and response review.
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("surveys", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="survey",
            name="category",
            field=models.CharField(blank=True, max_length=100),
        ),
        migrations.AddField(
            model_name="submission",
            name="status",
            field=models.CharField(
                choices=[
                    ("pending", "Kutilmoqda"),
                    ("approved", "Tasdiqlangan"),
                    ("rejected", "Rad etilgan"),
                    ("info_requested", "Qo‘shimcha ma’lumot so‘ralgan"),
                ],
                default="pending",
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name="submission",
            name="tutor_comment",
            field=models.TextField(blank=True),
        ),
        migrations.AlterField(
            model_name="question",
            name="kind",
            field=models.CharField(
                choices=[
                    ("short_text", "Qisqa matn"),
                    ("long_text", "Uzun matn"),
                    ("single_choice", "Bitta tanlov"),
                    ("multiple_choice", "Bir nechta tanlov"),
                    ("dropdown", "Ro‘yxat"),
                    ("file_upload", "Fayl"),
                    ("bio", "Tarjimai hol"),
                    ("date", "Sana"),
                    ("yes_no", "Ha / Yo‘q"),
                    ("image_upload", "Rasm"),
                ],
                default="short_text",
                max_length=20,
            ),
        ),
    ]
