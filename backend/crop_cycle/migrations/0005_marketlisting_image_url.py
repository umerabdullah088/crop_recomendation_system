from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('crop_cycle', '0004_accountprofile_marketlisting_marketplaceorder_and_more')]

    operations = [
        migrations.AddField(
            model_name='marketlisting',
            name='image_url',
            field=models.URLField(blank=True),
        ),
    ]
