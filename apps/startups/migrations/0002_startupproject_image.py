from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("startups", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="startupproject",
            name="image",
            field=models.ImageField(blank=True, null=True, upload_to="startups/"),
        ),
    ]
