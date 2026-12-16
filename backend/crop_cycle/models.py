from django.conf import settings
from django.db import models


class AccountProfile(models.Model):
    ROLE_CHOICES = [("FARMER", "Farmer"), ("BUYER", "Buyer")]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="agrisense_profile")
    role = models.CharField(max_length=12, choices=ROLE_CHOICES)
    display_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=32, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.display_name} ({self.role})"


class FarmField(models.Model):
    """A physical field/plot owned by one farmer."""
    farmer = models.ForeignKey(AccountProfile, on_delete=models.CASCADE, related_name="farm_fields")
    name = models.CharField(max_length=100)
    location = models.CharField(max_length=140, blank=True)
    area_acres = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["farmer", "name"], name="unique_field_name_per_farmer")]
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} — {self.farmer.display_name}"


class CropCycle(models.Model):

    farmer = models.ForeignKey(AccountProfile, null=True, blank=True, on_delete=models.SET_NULL, related_name="crop_cycles")
    field = models.ForeignKey(FarmField, null=True, blank=True, on_delete=models.SET_NULL, related_name="crop_cycles")

    STATUS_CHOICES = [
        ("ACTIVE", "Active"),
        ("COMPLETED", "Completed"),
        ("CANCELLED", "Cancelled"),
    ]

    crop = models.CharField(max_length=100)

    planting_date = models.DateField()

    expected_harvest_date = models.DateField(
        null=True,
        blank=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="ACTIVE"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.crop} - {self.planting_date}"


class MarketListing(models.Model):
    STATUS_CHOICES = [("ACTIVE", "Active"), ("SOLD_OUT", "Sold out"), ("ARCHIVED", "Archived")]

    farmer = models.ForeignKey(AccountProfile, on_delete=models.CASCADE, related_name="market_listings")
    title = models.CharField(max_length=140)
    crop = models.CharField(max_length=80)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=24, default="kg")
    price_per_unit = models.DecimalField(max_digits=10, decimal_places=2)
    location = models.CharField(max_length=120, blank=True)
    image_url = models.URLField(blank=True)
    contact_phone = models.CharField(max_length=32, blank=True)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=12, choices=STATUS_CHOICES, default="ACTIVE")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} by {self.farmer.display_name}"


class MarketplaceOrder(models.Model):
    STATUS_CHOICES = [("CONFIRMED", "Confirmed"), ("CANCELLED", "Cancelled")]

    listing = models.ForeignKey(MarketListing, on_delete=models.PROTECT, related_name="orders")
    buyer = models.ForeignKey(AccountProfile, on_delete=models.PROTECT, related_name="market_orders")
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    total = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=12, choices=STATUS_CHOICES, default="CONFIRMED")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} - {self.listing.title}"


class FertilizerApplication(models.Model):
    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("APPLIED", "Applied"),
        ("SKIPPED", "Skipped"),
    ]

    crop_cycle = models.ForeignKey(
        CropCycle,
        on_delete=models.CASCADE,
        related_name="fertilizer_applications"
    )

    fertilizer = models.CharField(max_length=150, blank=True)

    stage = models.CharField(max_length=100, blank=True)

    nutrients = models.CharField(max_length=100, blank=True)

    recommended_date = models.DateField(null=True, blank=True)

    application_date = models.DateField(null=True, blank=True)

    quantity = models.FloatField(null=True, blank=True)

    quantity_unit = models.CharField(max_length=20, default="kg")

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING"
    )

    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.crop_cycle.crop} - {self.stage}"
