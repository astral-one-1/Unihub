from django.db import migrations, models


def require_existing_student_password_reset(apps, schema_editor):
    User = apps.get_model("accounts", "User")
    User.objects.filter(role="student", is_superuser=False).update(must_change_password=True)


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0002_user_avatar_border_color"),
    ]

    operations = [
        migrations.AddField(
            model_name="user",
            name="must_change_password",
            field=models.BooleanField(db_index=True, default=False),
        ),
        migrations.RunPython(
            require_existing_student_password_reset,
            migrations.RunPython.noop,
        ),
    ]
