from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('crop_cycle', '0005_marketlisting_image_url')]

    operations = [
        migrations.AddField(
            model_name='marketlisting',
            name='contact_phone',
            field=models.CharField(blank=True, max_length=32),
        ),
    ]
