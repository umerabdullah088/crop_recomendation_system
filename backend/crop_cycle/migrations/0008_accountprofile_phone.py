from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("crop_cycle", "0007_farmfield_cropcycle_field")]

    operations = [
        migrations.AddField(
            model_name="accountprofile",
            name="phone",
            field=models.CharField(blank=True, max_length=32),
        ),
    ]
