from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("accounts", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="user",
            name="avatar_border_color",
            field=models.CharField(blank=True, default="", max_length=7),
        ),
    ]
