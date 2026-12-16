from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [("crop_cycle", "0006_marketlisting_contact_phone")]

    operations = [
        migrations.CreateModel(
            name="FarmField",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=100)),
                ("location", models.CharField(blank=True, max_length=140)),
                ("area_acres", models.DecimalField(blank=True, decimal_places=2, max_digits=8, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("farmer", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="farm_fields", to="crop_cycle.accountprofile")),
            ],
            options={"ordering": ["name"]},
        ),
        migrations.AddConstraint(
            model_name="farmfield",
            constraint=models.UniqueConstraint(fields=("farmer", "name"), name="unique_field_name_per_farmer"),
        ),
        migrations.AddField(
            model_name="cropcycle",
            name="field",
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="crop_cycles", to="crop_cycle.farmfield"),
        ),
    ]
