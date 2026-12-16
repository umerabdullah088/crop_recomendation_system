from io import BytesIO
from pathlib import Path

from PIL import Image, UnidentifiedImageError
from transformers import AutoImageProcessor, AutoModelForImageClassification, pipeline


MODEL_ID = "neghani/plantvillage-mobilenetv2"
MODEL_CACHE = Path(__file__).resolve().parents[2] / "ml" / "disease" / "hf-cache"
_classifier = None


# PlantVillage is a limited, controlled-image data set.  Keeping this map here
# lets the API detect when a farmer's stated crop and the classifier's crop
# family disagree, rather than turning a forced label into a spray suggestion.
SUPPORTED_CROPS = {
    "tomato": ("Tomato", ("tomato",)),
    "capsicum": ("Capsicum / chilli", ("pepper",)),
    "potato": ("Potato", ("potato",)),
    "grape": ("Grape", ("grape",)),
    "maize": ("Maize / corn", ("corn", "maize")),
    "apple": ("Apple", ("apple",)),
    "cherry": ("Cherry", ("cherry",)),
    "peach": ("Peach", ("peach",)),
    "strawberry": ("Strawberry", ("strawberry",)),
    "soybean": ("Soybean", ("soybean",)),
    "squash": ("Squash", ("squash",)),
}


def _classifier_instance():
    global _classifier
    if _classifier is None:
        MODEL_CACHE.mkdir(parents=True, exist_ok=True)
        processor = AutoImageProcessor.from_pretrained(MODEL_ID, cache_dir=str(MODEL_CACHE))
        model = AutoModelForImageClassification.from_pretrained(MODEL_ID, cache_dir=str(MODEL_CACHE))
        _classifier = pipeline("image-classification", model=model, image_processor=processor)
    return _classifier


def _readable_label(label):
    return label.replace("___", " — ").replace("_", " ").replace("(including sour)", "").strip()


def _advice_for(label, confidence):
    label_lower = label.lower()
    if "healthy" in label_lower:
        return "This leaf looks healthy to the model. Keep checking leaves weekly and remove any leaves that later develop unusual spots or curling."
    if confidence < 0.50:
        return "The model is not confident. Take another close photo of one leaf in daylight and ask a local agriculture officer before treating the crop."
    if "virus" in label_lower or "mosaic" in label_lower or "leaf curl" in label_lower:
        return "Possible viral disease: separate badly affected plants, remove heavily affected leaves or plants safely, and control insect vectors with locally approved advice. Viral diseases do not have a simple curative spray."
    if "bacterial" in label_lower:
        return "Possible bacterial disease: avoid touching wet plants, remove badly affected leaves, clean tools between plants, and ask a local agriculture officer for a crop-approved management plan."
    if "mites" in label_lower:
        return "Possible mite damage: check the underside of nearby leaves, remove heavily damaged leaves, and seek locally approved pest-management guidance before applying any product."
    if "blight" in label_lower or "spot" in label_lower or "rot" in label_lower or "mildew" in label_lower or "rust" in label_lower or "scorch" in label_lower:
        return "Possible fungal leaf disease: remove heavily affected leaves, keep foliage dry where possible, improve airflow, and confirm a crop-approved treatment with a local agriculture officer before spraying."
    return "Remove heavily affected leaves, avoid spreading plant material between fields, and confirm the result with a local agriculture officer before taking treatment action."


def _disease_details(label, confidence):
    """Return short, farmer-readable screening guidance for the detected label."""
    label_lower = label.lower()
    if "healthy" in label_lower:
        return {
            "cause": "The model did not find a common disease pattern in this photo.",
            "remedies": [
                "Check plants regularly for new spots, curling, or yellowing.",
                "Keep tools clean before moving between plants.",
            ],
        }
    if confidence < 0.50:
        return {
            "cause": "The photo does not match one disease clearly enough for a reliable identification.",
            "remedies": [
                "Take a close daylight photo of one affected leaf.",
                "Ask a local agriculture officer before using any treatment.",
            ],
        }
    if "virus" in label_lower or "mosaic" in label_lower or "leaf curl" in label_lower:
        return {
            "cause": "A virus-like pattern, often spread by insect vectors or infected planting material.",
            "remedies": [
                "Separate badly affected plants and remove them safely.",
                "Check nearby plants for insect vectors and use locally approved guidance.",
            ],
        }
    if "bacterial" in label_lower:
        return {
            "cause": "A possible bacterial leaf infection that can spread through wet leaves, hands, and tools.",
            "remedies": [
                "Do not handle plants while foliage is wet.",
                "Remove heavily affected leaves and clean tools between plants.",
            ],
        }
    if "mites" in label_lower:
        return {
            "cause": "Possible mite damage, usually starting on the underside of leaves.",
            "remedies": [
                "Inspect the underside of nearby leaves for mites or webbing.",
                "Remove severely damaged leaves and confirm local pest-management advice.",
            ],
        }
    if any(term in label_lower for term in ("blight", "spot", "rot", "mildew", "rust", "scorch")):
        return {
            "cause": "A possible fungal leaf disease, often encouraged by wet foliage and poor airflow.",
            "remedies": [
                "Remove badly affected leaves and dispose of them away from the field.",
                "Keep foliage dry where possible and improve airflow around plants.",
            ],
        }
    return {
        "cause": "The model found a possible leaf problem that needs local confirmation.",
        "remedies": [
            "Avoid moving affected plant material between fields.",
            "Show the plant and this result to a local agriculture officer before treating it.",
        ],
    }


def _crop_match(declared_crop, label):
    """Return whether a named crop agrees with the model label, if testable."""
    if not declared_crop or declared_crop == "other":
        return None
    crop = SUPPORTED_CROPS.get(declared_crop)
    if not crop:
        return None
    return any(token in label.lower() for token in crop[1])


def diagnose_leaf(uploaded_file, declared_crop=None):
    try:
        image = Image.open(BytesIO(uploaded_file.read())).convert("RGB")
    except UnidentifiedImageError as error:
        raise ValueError("This file is not a readable image.") from error

    # Get the model's complete small label set, then restrict the displayed
    # result to the crop chosen by the farmer.  Without this, a soybean photo
    # can be presented as a confident tomato result simply because tomato was
    # the closest label across all crops.
    predictions = _classifier_instance()(image, top_k=38)
    model_top = predictions[0]
    crop_predictions = [
        item for item in predictions
        if declared_crop and declared_crop != "other" and _crop_match(declared_crop, item["label"])
    ]
    top = crop_predictions[0] if crop_predictions else model_top
    alternatives = crop_predictions[1:3] if crop_predictions else predictions[1:3]
    confidence = float(top["score"])
    label = top["label"]
    details = _disease_details(label, confidence)
    return {
        "disease": _readable_label(label),
        "confidence": round(confidence * 100, 1),
        "model_closest_match": _readable_label(model_top["label"]),
        "needs_confirmation": confidence < 0.50,
        "advice": _advice_for(label, confidence),
        "cause": details["cause"],
        "remedies": details["remedies"],
        "declared_crop": declared_crop or "other",
        "alternatives": [
            {"label": _readable_label(item["label"]), "confidence": round(float(item["score"]) * 100, 1)}
            for item in alternatives
        ],
    }
