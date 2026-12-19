import json
import re
import ssl
from io import BytesIO
from decimal import Decimal, InvalidOperation
from urllib.parse import parse_qs, urlparse
from urllib.request import Request, urlopen
import certifi
from PIL import Image
from django.contrib.auth import authenticate, get_user_model, login, logout
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import transaction
from ml_service.crop_predictor import (
    predict_crop,
    predict_crop_with_explanation,
)
from ml_service.fertilizer_predictor import predict_fertilizer
from crop_cycle.services.crop_cycle_service import create_crop_cycle
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from pypdf import PdfReader
import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from crop_cycle.models import CropCycle, FertilizerApplication
from ml_service.fertilizer_predictor import predict_fertilizer

from crop_cycle.services.crop_cycle_service import create_crop_cycle
from crop_cycle.models import (
    CropCycle,
    FertilizerApplication,
    AccountProfile,
    FarmField,
    MarketListing,
    MarketplaceOrder,
)


def _field_data(field):
    return {
        "id": field.id,
        "name": field.name,
        "location": field.location,
        "area_acres": float(field.area_acres) if field.area_acres is not None else None,
    }


@csrf_exempt
def farm_fields_view(request):
    profile, error = _request_profile(request, "FARMER")
    if error:
        return error

    if request.method == "GET":
        return JsonResponse({"fields": [_field_data(field) for field in profile.farm_fields.all()]})
    if request.method != "POST":
        return JsonResponse({"error": "Only GET and POST methods are allowed."}, status=405)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Enter valid field details."}, status=400)
    name = str(data.get("name", "")).strip()
    location = str(data.get("location", "")).strip()
    if not name:
        return JsonResponse({"error": "Give this field a name, for example North field."}, status=400)
    try:
        area_acres = Decimal(str(data["area_acres"])) if data.get("area_acres") not in (None, "") else None
        if area_acres is not None and area_acres <= 0:
            raise InvalidOperation
    except (InvalidOperation, ValueError):
        return JsonResponse({"error": "Field area must be a number greater than zero."}, status=400)

    try:
        field = FarmField.objects.create(farmer=profile, name=name, location=location, area_acres=area_acres)
    except Exception as error:
        if "unique" in str(error).lower():
            return JsonResponse({"error": "You already have a field with this name."}, status=400)
        return JsonResponse({"error": "Could not save this field."}, status=400)
    return JsonResponse({"field": _field_data(field)}, status=201)


SOIL_REPORT_PATTERNS = {
    "nitrogen": [r"(?:available\s+)?nitrogen(?:\s*\(?n\)?)?"],
    "phosphorus": [r"(?:available\s+)?phosph(?:orus|orous)(?:\s*\(?p\)?)?", r"\bavailable\s+p\b"],
    "potassium": [r"(?:available\s+)?potassium(?:\s*\(?k\)?)?", r"\bavailable\s+k\b"],
    "ph": [r"\bp\.?\s*h\b"],
    "carbon": [r"organic\s+carbon", r"\boc\s*%?\b"],
    "moisture": [r"(?:soil\s+)?moisture(?:\s*content)?"],
}


def _soil_report_value(text, patterns):
    for pattern in patterns:
        match = re.search(pattern + r"[^0-9]{0,50}([0-9]+(?:\.[0-9]+)?)", text, re.IGNORECASE)
        if match:
            return match.group(1)
    return None


@csrf_exempt
def extract_soil_report_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "Only POST method is allowed."}, status=405)
    profile, error = _request_profile(request, "FARMER")
    if error:
        return error
    report = request.FILES.get("report")
    if not report:
        return JsonResponse({"error": "Upload a soil-test report PDF."}, status=400)
    if not report.name.lower().endswith(".pdf"):
        return JsonResponse({"error": "Upload a PDF soil-test report."}, status=400)
    if report.size > 10 * 1024 * 1024:
        return JsonResponse({"error": "Use a PDF smaller than 10 MB."}, status=400)
    try:
        reader = PdfReader(BytesIO(report.read()))
        text = "\n".join((page.extract_text() or "") for page in reader.pages[:10])
    except Exception:
        return JsonResponse({"error": "We could not read this PDF. Try another soil-test report."}, status=400)
    if not text.strip():
        return JsonResponse({"error": "This looks like a scanned PDF with no selectable text. Upload a text-based report or enter the values shown on the report."}, status=400)

    values = {key: _soil_report_value(text, patterns) for key, patterns in SOIL_REPORT_PATTERNS.items()}
    values = {key: value for key, value in values.items() if value is not None}
    soil_match = re.search(r"soil\s*(?:type|texture)\s*[:\-]?\s*(loamy|sandy|clayey|black|red|silt|clay|alluvial)", text, re.IGNORECASE)
    if soil_match:
        values["soil"] = soil_match.group(1).title()
    if not values:
        return JsonResponse({"error": "We found the PDF but could not identify common soil-test values. Upload a clearer lab report or enter the readings manually."}, status=400)
    return JsonResponse({
        "values": values,
        "found": list(values.keys()),
        "message": f"Read {len(values)} soil value{'s' if len(values) != 1 else ''} from {report.name}. Review them before generating the recommendation.",
    })


@csrf_exempt
def create_crop_cycle_view(request):

    if request.method != "POST":
        return JsonResponse(
            {"error": "Only POST method is allowed."},
            status=405
        )

    try:
        data = json.loads(request.body)

        crop = data.get("crop")
        planting_date = data.get("planting_date")
        expected_harvest_date = data.get(
            "expected_harvest_date"
        )

        if not crop or not planting_date:
            return JsonResponse(
                {
                    "error": "crop and planting_date are required."
                },
                status=400
            )

        from datetime import date

        planting_date = date.fromisoformat(planting_date)

        if expected_harvest_date:
            expected_harvest_date = date.fromisoformat(
                expected_harvest_date
            )

        crop_cycle, applications = create_crop_cycle(
            crop=crop,
            planting_date=planting_date,
            expected_harvest_date=expected_harvest_date,
        )

        return JsonResponse(
            {
                "message": "Crop cycle created successfully.",
                "crop_cycle": {
                    "id": crop_cycle.id,
                    "crop": crop_cycle.crop,
                    "planting_date": str(
                        crop_cycle.planting_date
                    ),
                    "expected_harvest_date": (
                        str(crop_cycle.expected_harvest_date)
                        if crop_cycle.expected_harvest_date
                        else None
                    ),
                    "status": crop_cycle.status,
                },
                "fertilizer_applications": [
                    {
                        "id": application.id,
                        "fertilizer": application.fertilizer,
                        "recommended_date": (
                            str(application.recommended_date)
                            if application.recommended_date
                            else None
                        ),
                        "status": application.status,
                        "notes": application.notes,
                    }
                    for application in applications
                ],
            },
            status=201
        )

    except ValueError as error:
        return JsonResponse(
            {"error": str(error)},
            status=400
        )

    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON."},
            status=400
        )

    except Exception as error:
        return JsonResponse(
            {"error": str(error)},
            status=500
        )


def crop_cycle_list_view(request):

    if request.method != "GET":
        return JsonResponse(
            {"error": "Only GET method is allowed."},
            status=405
        )

    profile, error = _request_profile(request, "FARMER")
    if error:
        return error
    crop_cycles = CropCycle.objects.filter(farmer=profile).select_related("field").order_by("-created_at")

    result = []

    for crop_cycle in crop_cycles:

        applications = []

        for application in crop_cycle.fertilizer_applications.all():
          applications.append({
    "id": application.id,
    "stage": application.stage,
    "nutrients": (
        application.nutrients.split(", ")
        if application.nutrients
        else []
    ),
    "fertilizer": application.fertilizer or "Not decided yet",
    "recommended_date": (
        str(application.recommended_date)
        if application.recommended_date
        else None
    ),
    "application_date": (
        str(application.application_date)
        if application.application_date
        else None
    ),
    "status": application.status,
    "notes": application.notes,
})

        result.append({
            "id": crop_cycle.id,
            "crop": crop_cycle.crop,
            "field": _field_data(crop_cycle.field) if crop_cycle.field else None,
            "planting_date": str(crop_cycle.planting_date),
            "expected_harvest_date": (
                str(crop_cycle.expected_harvest_date)
                if crop_cycle.expected_harvest_date
                else None
            ),
            "status": crop_cycle.status,
            "fertilizer_applications": applications,
        })

    return JsonResponse(
        {
            "count": len(result),
            "crop_cycles": result,
        }
    )


# def crop_cycle_detail_view(request, cycle_id):

    if request.method != "GET":
        return JsonResponse(
            {"error": "Only GET method is allowed."},
            status=405
        )

    try:
        crop_cycle = CropCycle.objects.get(id=cycle_id)

    except CropCycle.DoesNotExist:
        return JsonResponse(
            {"error": "Crop cycle not found."},
            status=404
        )

        applications = []

    for application in crop_cycle.fertilizer_applications.all():
        applications.append({
            "id": application.id,
            "fertilizer": application.fertilizer,
            "stage": application.stage,
            "nutrients": (
                application.nutrients.split(", ")
                if application.nutrients
                else []
            ),
            "recommended_date": (
                str(application.recommended_date)
                if application.recommended_date
                else None
            ),
            "application_date": (
                str(application.application_date)
                if application.application_date
                else None
            ),
            "status": application.status,
            "notes": application.notes,
        })

    return JsonResponse({
        "id": crop_cycle.id,
        "crop": crop_cycle.crop,
        "planting_date": str(crop_cycle.planting_date),
        "expected_harvest_date": (
            str(crop_cycle.expected_harvest_date)
            if crop_cycle.expected_harvest_date
            else None
        ),
        "status": crop_cycle.status,
        "fertilizer_applications": applications,
    })
def crop_cycle_detail_view(request, cycle_id):

    if request.method != "GET":
        return JsonResponse(
            {"error": "Only GET method is allowed."},
            status=405
        )

    try:
        profile, error = _request_profile(request, "FARMER")
        if error:
            return error
        crop_cycle = CropCycle.objects.select_related("field").get(id=cycle_id, farmer=profile)

    except CropCycle.DoesNotExist:
        return JsonResponse(
            {"error": "Crop cycle not found."},
            status=404
        )

    applications = []

    for application in crop_cycle.fertilizer_applications.all():
       applications.append({
    "id": application.id,
    "stage": application.stage,
    "nutrients": (
        application.nutrients.split(", ")
        if application.nutrients
        else []
    ),
    "fertilizer": application.fertilizer or "Not decided yet",
    "recommended_date": (
        str(application.recommended_date)
        if application.recommended_date
        else None
    ),
    "application_date": (
        str(application.application_date)
        if application.application_date
        else None
    ),
    "status": application.status,
    "notes": application.notes,
})

    return JsonResponse({
        "id": crop_cycle.id,
        "crop": crop_cycle.crop,
        "field": _field_data(crop_cycle.field) if crop_cycle.field else None,
        "planting_date": str(crop_cycle.planting_date),
        "expected_harvest_date": (
            str(crop_cycle.expected_harvest_date)
            if crop_cycle.expected_harvest_date
            else None
        ),
        "status": crop_cycle.status,
        "fertilizer_applications": applications,
    })



@csrf_exempt
def update_crop_cycle_status_view(request, cycle_id):
    if request.method != "PATCH":
        return JsonResponse({"error": "Only PATCH method is allowed."}, status=405)
    profile, error = _request_profile(request, "FARMER")
    if error:
        return error
    try:
        crop_cycle = CropCycle.objects.get(id=cycle_id, farmer=profile)
    except CropCycle.DoesNotExist:
        return JsonResponse({"error": "Crop cycle not found."}, status=404)
    try:
        status = json.loads(request.body).get("status")
    except json.JSONDecodeError:
        status = None
    if status not in {"COMPLETED", "CANCELLED"}:
        return JsonResponse({"error": "Choose COMPLETED or CANCELLED."}, status=400)
    crop_cycle.status = status
    crop_cycle.save(update_fields=["status", "updated_at"])
    return JsonResponse({"id": crop_cycle.id, "status": crop_cycle.status})


@csrf_exempt
def update_fertilizer_application_view(request, application_id):

    if request.method != "PATCH":
        return JsonResponse(
            {"error": "Only PATCH method is allowed."},
            status=405
        )

    try:
        from datetime import date

        profile, error = _request_profile(request, "FARMER")
        if error:
            return error
        application = FertilizerApplication.objects.get(id=application_id, crop_cycle__farmer=profile)

        data = json.loads(request.body)

        status = data.get("status")
        application_date = data.get("application_date")

        if status:
            valid_statuses = {
                choice[0]
                for choice in FertilizerApplication.STATUS_CHOICES
            }

            if status not in valid_statuses:
                return JsonResponse(
                    {
                        "error": "Invalid status.",
                        "valid_statuses": list(valid_statuses),
                    },
                    status=400
                )

            application.status = status

        if application_date:
            application.application_date = date.fromisoformat(
                application_date
            )

        application.save()

        return JsonResponse({
            "message": "Fertilizer application updated successfully.",
            "fertilizer_application": {
                "id": application.id,
                "crop_cycle_id": application.crop_cycle.id,
                "fertilizer": application.fertilizer,
                "recommended_date": (
                    str(application.recommended_date)
                    if application.recommended_date
                    else None
                ),
                "application_date": (
                    str(application.application_date)
                    if application.application_date
                    else None
                ),
                "status": application.status,
                "notes": application.notes,
            }
        })

    except FertilizerApplication.DoesNotExist:
        return JsonResponse(
            {"error": "Fertilizer application not found."},
            status=404
        )

    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON."},
            status=400
        )

    except ValueError as error:
        return JsonResponse(
            {"error": str(error)},
            status=400
        )

@csrf_exempt
def predict_and_create_crop_cycle(request):

    if request.method != "POST":
        return JsonResponse(
            {"error": "Only POST method is allowed."},
            status=405
        )

    profile, error = _request_profile(request, "FARMER")
    if error:
        return error

    try:
        data = json.loads(request.body)

        required_fields = [
            "field_id",
            "nitrogen",
            "phosphorus",
            "potassium",
            "temperature",
            "humidity",
            "ph",
            "rainfall",
            "moisture",
            "carbon",
            "soil",
            "planting_date",
        ]

        missing_fields = [
            field
            for field in required_fields
            if field not in data
        ]

        if missing_fields:
            return JsonResponse(
                {
                    "error": "Missing required fields.",
                    "missing_fields": missing_fields,
                },
                status=400
            )

        from datetime import date

        # -------------------------
        # 1. Crop prediction
        # -------------------------

        # 1. Crop prediction with SHAP explanation

        crop_explanation =    predict_crop_with_explanation(
            nitrogen=data["nitrogen"],
            phosphorus=data["phosphorus"],
            potassium=data["potassium"],
            temperature=data["temperature"],
            humidity=data["humidity"],
            ph=data["ph"],
            rainfall=data["rainfall"],
        )

        crop = crop_explanation["crop"]
        # -------------------------
        # 2. Fertilizer prediction
        # -------------------------

        fertilizer = predict_fertilizer(
            temperature=data["temperature"],
            moisture=data["moisture"],
            rainfall=data["rainfall"],
            ph=data["ph"],
            nitrogen=data["nitrogen"],
            phosphorous=data["phosphorus"],
            potassium=data["potassium"],
            carbon=data["carbon"],
            soil=data["soil"],
            crop=crop,
        )

        # -------------------------
        # 3. Create CropCycle
        # -------------------------

        planting_date = date.fromisoformat(
            data["planting_date"]
        )

        expected_harvest_date = None

        if data.get("expected_harvest_date"):
            expected_harvest_date = date.fromisoformat(
                data["expected_harvest_date"]
            )

        try:
            field = FarmField.objects.get(id=int(data["field_id"]), farmer=profile)
        except (FarmField.DoesNotExist, TypeError, ValueError):
            return JsonResponse({"error": "Choose one of your saved fields."}, status=400)

        active_cycle = CropCycle.objects.filter(farmer=profile, field=field, status="ACTIVE").first()
        if active_cycle:
            return JsonResponse({
                "error": f"{field.name} already has an active {active_cycle.crop} crop cycle and fertilizer schedule. Complete or cancel it before starting another crop in this field.",
                "active_cycle_id": active_cycle.id,
            }, status=409)

        crop_cycle, applications = create_crop_cycle(
            crop=crop,
            planting_date=planting_date,
            expected_harvest_date=expected_harvest_date,
            recommended_fertilizer=fertilizer,
            farmer=profile,
            field=field,
        )

        return JsonResponse(
            {
                "message": "Crop and fertilizer recommendations generated successfully.",
                "prediction": {
                    "crop": crop,
                    "fertilizer": fertilizer,
                    "crop_probability": crop_explanation[
                        "predicted_probability"
                    ],
                    "explanation_method": crop_explanation[
                        "explanation_method"
                    ],
                    "feature_contributions": crop_explanation[
                        "feature_contributions"
                    ],
                },
                "crop_cycle": {
                    "id": crop_cycle.id,
                    "crop": crop_cycle.crop,
                    "field": _field_data(crop_cycle.field) if crop_cycle.field else None,
                    "planting_date": str(
                        crop_cycle.planting_date
                    ),
                    "expected_harvest_date": (
                        str(crop_cycle.expected_harvest_date)
                        if crop_cycle.expected_harvest_date
                        else None
                    ),
                    "status": crop_cycle.status,
                },
                "fertilizer_applications": [
                    {
                        "id": application.id,
                        "fertilizer": application.fertilizer,
                        "recommended_date": (
                            str(application.recommended_date)
                            if application.recommended_date
                            else None
                        ),
                        "status": application.status,
                        "notes": application.notes,
                    }
                    for application in applications
                ],
            },
            status=201
        )

    except ValueError as error:
        return JsonResponse(
            {"error": str(error)},
            status=400
        )

    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON."},
            status=400
        )

    except Exception as error:
        return JsonResponse(
            {"error": str(error)},
            status=500
        )



@csrf_exempt
def recommend_fertilizer_view(request, cycle_id, application_id):

    if request.method != "POST":
        return JsonResponse(
            {"error": "Only POST method is allowed."},
            status=405
        )

    profile, error = _request_profile(request, "FARMER")
    if error:
        return error

    try:
        crop_cycle = CropCycle.objects.get(id=cycle_id, farmer=profile)

    except CropCycle.DoesNotExist:
        return JsonResponse(
            {"error": "Crop cycle not found."},
            status=404
        )

    try:
        application = FertilizerApplication.objects.get(
            id=application_id,
            crop_cycle=crop_cycle
        )

    except FertilizerApplication.DoesNotExist:
        return JsonResponse(
            {"error": "Fertilizer application not found for this crop cycle."},
            status=404
        )

    try:
        data = json.loads(request.body)

        required_fields = [
            "temperature",
            "moisture",
            "rainfall",
            "ph",
            "nitrogen",
            "phosphorous",
            "potassium",
            "carbon",
            "soil",
        ]

        missing_fields = [
            field for field in required_fields
            if field not in data
        ]

        if missing_fields:
            return JsonResponse(
                {
                    "error": "Missing required fields.",
                    "fields": missing_fields
                },
                status=400
            )

        fertilizer = predict_fertilizer(
            temperature=data["temperature"],
            moisture=data["moisture"],
            rainfall=data["rainfall"],
            ph=data["ph"],
            nitrogen=data["nitrogen"],
            phosphorous=data["phosphorous"],
            potassium=data["potassium"],
            carbon=data["carbon"],
            soil=data["soil"],
            crop=crop_cycle.crop,
        )

        application.fertilizer = fertilizer
        application.save()

        return JsonResponse({
            "message": "Fresh fertilizer recommendation generated successfully.",
            "crop": crop_cycle.crop,
            "stage": application.stage,
            "fertilizer": fertilizer,
            "application": {
                "id": application.id,
                "recommended_date": (
                    str(application.recommended_date)
                    if application.recommended_date
                    else None
                ),
                "status": application.status,
            }
        })

    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON."},
            status=400
        )

    except Exception as e:
        return JsonResponse(
            {"error": str(e)},
            status=500
        )


def _profile_data(profile):
    return {
        "id": profile.id,
        "name": profile.display_name,
        "email": profile.user.email,
        "phone": profile.phone,
        "role": profile.role.lower(),
    }


def _request_profile(request, required_role=None):
    if not request.user.is_authenticated:
        return None, JsonResponse({"error": "Please sign in to continue."}, status=401)
    try:
        profile = request.user.agrisense_profile
    except AccountProfile.DoesNotExist:
        return None, JsonResponse({"error": "Account profile is unavailable."}, status=403)
    if required_role and profile.role != required_role:
        return None, JsonResponse({"error": f"This action is available to {required_role.lower()} accounts only."}, status=403)
    return profile, None


def _listing_data(listing):
    return {
        "id": listing.id,
        "title": listing.title,
        "crop": listing.crop,
        "quantity": float(listing.quantity),
        "unit": listing.unit,
        "price_per_unit": float(listing.price_per_unit),
        "location": listing.location,
        "image_url": listing.image_url,
        "description": listing.description,
        "status": listing.status,
        "farmer": listing.farmer.display_name,
        "farmer_contact": {
            "email": listing.farmer.user.email,
            "phone": listing.contact_phone,
        },
        "farmer_id": listing.farmer_id,
        "created_at": listing.created_at.isoformat(),
    }


@csrf_exempt
def register_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "Only POST method is allowed."}, status=405)
    try:
        data = json.loads(request.body)
        name = str(data.get("name", "")).strip()
        email = str(data.get("email", "")).strip().lower()
        password = str(data.get("password", ""))
        role = str(data.get("role", "")).upper()
        if not name or not email or not password or role not in {"FARMER", "BUYER"}:
            return JsonResponse({"error": "Name, email, password, and a valid account type are required."}, status=400)
        if len(password) < 8:
            return JsonResponse({"error": "Password must be at least 8 characters."}, status=400)
        User = get_user_model()
        if User.objects.filter(username=email).exists() or User.objects.filter(email=email).exists():
            return JsonResponse({"error": "An account with this email already exists."}, status=400)
        user = User.objects.create_user(username=email, email=email, password=password, first_name=name)
        profile = AccountProfile.objects.create(user=user, display_name=name, role=role)
        login(request, user)
        return JsonResponse({"message": "Account created.", "user": _profile_data(profile)}, status=201)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON."}, status=400)


@csrf_exempt
def login_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "Only POST method is allowed."}, status=405)
    try:
        data = json.loads(request.body)
        email = str(data.get("email", "")).strip().lower()
        user = authenticate(request, username=email, password=str(data.get("password", "")))
        if not user:
            return JsonResponse({"error": "Incorrect email or password."}, status=400)
        login(request, user)
        return JsonResponse({"user": _profile_data(user.agrisense_profile)})
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON."}, status=400)


@csrf_exempt
def logout_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "Only POST method is allowed."}, status=405)
    logout(request)
    return JsonResponse({"message": "Signed out."})


def current_user_view(request):
    profile, error = _request_profile(request)
    if error:
        return error
    return JsonResponse({"user": _profile_data(profile)})


@csrf_exempt
def profile_view(request):
    profile, error = _request_profile(request)
    if error:
        return error
    if request.method == "GET":
        return JsonResponse({"user": _profile_data(profile)})
    if request.method != "PATCH":
        return JsonResponse({"error": "Only GET and PATCH methods are allowed."}, status=405)
    try:
        data = json.loads(request.body)
        name = str(data.get("name", "")).strip()
        phone = str(data.get("phone", "")).strip()
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid profile details."}, status=400)
    if not name:
        return JsonResponse({"error": "Enter your name."}, status=400)
    if len(name) > 120 or len(phone) > 32:
        return JsonResponse({"error": "Please enter a shorter name or phone number."}, status=400)
    profile.display_name = name
    profile.phone = phone
    profile.save(update_fields=["display_name", "phone"])
    profile.user.first_name = name
    profile.user.save(update_fields=["first_name"])
    return JsonResponse({"message": "Profile updated.", "user": _profile_data(profile)})


@csrf_exempt
def marketplace_listings_view(request):
    if request.method == "GET":
        mine = request.GET.get("mine") == "1"
        listings = MarketListing.objects.select_related("farmer").order_by("-created_at")
        if mine:
            profile, error = _request_profile(request, "FARMER")
            if error:
                return error
            listings = listings.filter(farmer=profile).exclude(status="ARCHIVED")
        else:
            listings = listings.filter(status="ACTIVE")
        return JsonResponse({"listings": [_listing_data(listing) for listing in listings]})

    if request.method != "POST":
        return JsonResponse({"error": "Only GET and POST methods are allowed."}, status=405)
    profile, error = _request_profile(request, "FARMER")
    if error:
        return error
    try:
        data = json.loads(request.body)
        title = str(data.get("title", "")).strip()
        crop = str(data.get("crop", "")).strip()
        if not title or not crop:
            return JsonResponse({"error": "Product title and crop are required."}, status=400)
        contact_phone = str(data.get("contact_phone", "")).strip()
        if not contact_phone:
            return JsonResponse({"error": "Add a buyer contact phone number to publish this listing."}, status=400)
        quantity = Decimal(str(data.get("quantity", "")))
        price = Decimal(str(data.get("price_per_unit", "")))
        if quantity <= 0 or price <= 0:
            return JsonResponse({"error": "Quantity and price must be greater than zero."}, status=400)
        listing = MarketListing.objects.create(
            farmer=profile, title=title, crop=crop, quantity=quantity,
            unit=str(data.get("unit", "kg")).strip() or "kg",
            price_per_unit=price, location=str(data.get("location", "")).strip(),
            image_url=str(data.get("image_url", "")).strip(),
            contact_phone=contact_phone,
            description=str(data.get("description", "")).strip(),
        )
        return JsonResponse({"listing": _listing_data(listing)}, status=201)
    except (json.JSONDecodeError, InvalidOperation):
        return JsonResponse({"error": "Enter valid listing details."}, status=400)


@csrf_exempt
def marketplace_listing_detail_view(request, listing_id):
    """Let a farmer maintain only their own marketplace listing."""
    profile, error = _request_profile(request, "FARMER")
    if error:
        return error
    try:
        listing = MarketListing.objects.get(id=listing_id, farmer=profile)
    except MarketListing.DoesNotExist:
        return JsonResponse({"error": "This product listing was not found."}, status=404)

    if request.method == "DELETE":
        # Orders keep a protected reference to the listing.  Archive in that
        # case so it disappears for farmers and buyers without losing history.
        if listing.orders.exists():
            listing.status = "ARCHIVED"
            listing.save(update_fields=["status", "updated_at"])
        else:
            listing.delete()
        return JsonResponse({"message": "Product removed from the marketplace."})

    if request.method != "PATCH":
        return JsonResponse({"error": "Only PATCH and DELETE methods are allowed."}, status=405)

    try:
        data = json.loads(request.body)
        title = str(data.get("title", "")).strip()
        crop = str(data.get("crop", "")).strip()
        contact_phone = str(data.get("contact_phone", "")).strip()
        quantity = Decimal(str(data.get("quantity", "")))
        price = Decimal(str(data.get("price_per_unit", "")))
        if not title or not crop or not contact_phone:
            return JsonResponse({"error": "Title, crop, and buyer contact phone are required."}, status=400)
        if quantity < 0 or price <= 0:
            return JsonResponse({"error": "Quantity cannot be negative and price must be greater than zero."}, status=400)

        listing.title = title
        listing.crop = crop
        listing.quantity = quantity
        listing.unit = str(data.get("unit", "kg")).strip() or "kg"
        listing.price_per_unit = price
        listing.location = str(data.get("location", "")).strip()
        listing.image_url = str(data.get("image_url", "")).strip()
        listing.contact_phone = contact_phone
        listing.description = str(data.get("description", "")).strip()
        # A zero quantity is hidden from buyers; adding stock makes it live again.
        listing.status = "ACTIVE" if quantity > 0 else "SOLD_OUT"
        listing.save()
        return JsonResponse({"message": "Product updated.", "listing": _listing_data(listing)})
    except (json.JSONDecodeError, InvalidOperation):
        return JsonResponse({"error": "Enter valid listing details."}, status=400)


@csrf_exempt
def marketplace_purchase_view(request, listing_id):
    if request.method != "POST":
        return JsonResponse({"error": "Only POST method is allowed."}, status=405)
    buyer, error = _request_profile(request, "BUYER")
    if error:
        return error
    try:
        data = json.loads(request.body)
        quantity = Decimal(str(data.get("quantity", "")))
        if quantity <= 0:
            return JsonResponse({"error": "Quantity must be greater than zero."}, status=400)
        with transaction.atomic():
            listing = MarketListing.objects.select_for_update().select_related("farmer").get(id=listing_id, status="ACTIVE")
            if listing.farmer_id == buyer.id:
                return JsonResponse({"error": "You cannot purchase your own listing."}, status=400)
            if quantity > listing.quantity:
                return JsonResponse({"error": f"Only {listing.quantity} {listing.unit} is available."}, status=400)
            total = quantity * listing.price_per_unit
            order = MarketplaceOrder.objects.create(listing=listing, buyer=buyer, quantity=quantity, total=total)
            listing.quantity -= quantity
            if listing.quantity == 0:
                listing.status = "SOLD_OUT"
            listing.save(update_fields=["quantity", "status", "updated_at"])
        return JsonResponse({"message": "Purchase confirmed.", "order": _order_data(order)}, status=201)
    except MarketListing.DoesNotExist:
        return JsonResponse({"error": "This listing is no longer available."}, status=404)
    except (json.JSONDecodeError, InvalidOperation):
        return JsonResponse({"error": "Enter a valid purchase quantity."}, status=400)


def _order_data(order):
    return {
        "id": order.id,
        "title": order.listing.title,
        "crop": order.listing.crop,
        "quantity": float(order.quantity),
        "unit": order.listing.unit,
        "total": float(order.total),
        "status": order.status,
        "farmer": order.listing.farmer.display_name,
        "buyer": order.buyer.display_name,
        "created_at": order.created_at.isoformat(),
    }


def marketplace_orders_view(request):
    profile, error = _request_profile(request)
    if error:
        return error
    orders = MarketplaceOrder.objects.select_related("listing", "listing__farmer", "buyer").order_by("-created_at")
    if profile.role == "BUYER":
        orders = orders.filter(buyer=profile)
    else:
        orders = orders.filter(listing__farmer=profile)
    return JsonResponse({"orders": [_order_data(order) for order in orders]})


def _google_drive_image(image_url):
    """Download one public Google Drive image without allowing arbitrary server-side URLs."""
    try:
        parsed = urlparse(image_url.strip())
    except (AttributeError, ValueError) as error:
        raise ValueError("Enter a valid public Google Drive image link.") from error
    if parsed.scheme != "https" or parsed.hostname not in {
        "drive.google.com", "docs.google.com", "drive.usercontent.google.com",
    }:
        raise ValueError("Use a public Google Drive image link.")

    file_id = re.search(r"/file/d/([^/]+)", parsed.path)
    if file_id:
        file_id = file_id.group(1)
    else:
        file_id = parse_qs(parsed.query).get("id", [""])[0]
    if not re.fullmatch(r"[A-Za-z0-9_-]{10,}", file_id or ""):
        raise ValueError("This Google Drive link does not contain an image file ID.")

    # Drive's normal download URL may return a confirmation page for some
    # public files. The thumbnail URL is a reliable image fallback and is
    # more than sufficient for the classifier's small input size.
    candidates = (
        f"https://drive.usercontent.google.com/download?id={file_id}&export=download&confirm=t",
        f"https://drive.google.com/thumbnail?id={file_id}&sz=w1600",
    )
    last_error = None
    for download_url in candidates:
        try:
            request = Request(download_url, headers={
                "User-Agent": "Mozilla/5.0 (compatible; AgriSense-AI/1.0)",
                "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
            })
            with urlopen(
                request,
                timeout=12,
                context=ssl.create_default_context(cafile=certifi.where()),
            ) as response:
                content = response.read(10 * 1024 * 1024 + 1)
            if not content or len(content) > 10 * 1024 * 1024:
                continue
            # Google Drive often serves images as WebP. Decode the source format
            # with Pillow and hand the classifier a real JPEG so the filename,
            # MIME type and bytes always agree. This also accepts PNG/JPEG links.
            with Image.open(BytesIO(content)) as source_image:
                source_image.load()
                normalized = source_image.convert("RGB")
                output = BytesIO()
                normalized.save(output, format="JPEG", quality=92, optimize=True)
            return SimpleUploadedFile(
                "leaf-from-google-drive.jpg",
                output.getvalue(),
                content_type="image/jpeg",
            )
        except Exception as error:
            last_error = error
    raise ValueError("We could not download a usable image from that Google Drive link. Make sure it is an image file and sharing is set to ‘Anyone with the link’.") from last_error


@csrf_exempt
def diagnose_leaf_disease_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "Only POST method is allowed."}, status=405)
    profile, error = _request_profile(request, "FARMER")
    if error:
        return error
    images = request.FILES.getlist("images") or request.FILES.getlist("image")
    image_url = request.POST.get("image_url", "").strip()
    if image_url:
        try:
            images.append(_google_drive_image(image_url))
        except ValueError as error:
            return JsonResponse({"error": str(error)}, status=400)
    if not images:
        return JsonResponse({"error": "Add a leaf photo or a public Google Drive image link."}, status=400)
    if len(images) > 5:
        return JsonResponse({"error": "Please upload up to 5 leaf photos at one time."}, status=400)
    declared_crop = request.POST.get("crop", "other").strip().lower()
    try:
        # PyTorch is large enough to exceed a free hosted instance if it is
        # imported during normal sign-in, marketplace, or crop requests.
        # Import it only when a farmer actively starts a leaf check.
        from ml_service.disease_predictor import diagnose_leaf

        checks = [
            {"filename": image.name, **diagnose_leaf(image, declared_crop)}
            for image in images
        ]
        return JsonResponse({
            "checks": checks,
            "disclaimer": "This AI result is a screening aid, not a confirmed diagnosis. Confirm treatment decisions with a qualified agriculture professional.",
        })
    except ValueError as error:
        return JsonResponse({"error": str(error)}, status=400)
    except Exception as error:
        return JsonResponse({"error": f"Leaf analysis is unavailable: {error}"}, status=503)
