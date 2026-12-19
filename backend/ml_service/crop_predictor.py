
from pathlib import Path

import joblib
import numpy as np
import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
MODEL_PATH = PROJECT_ROOT / "ml" / "crop" / "crop_model.pkl"

FEATURE_NAMES = [
    "N",
    "P",
    "K",
    "temperature",
    "humidity",
    "ph",
    "rainfall",
]

FEATURE_LABELS = {
    "N": "Nitrogen",
    "P": "Phosphorus",
    "K": "Potassium",
    "temperature": "Temperature",
    "humidity": "Humidity",
    "ph": "Soil pH",
    "rainfall": "Rainfall",
}

crop_model = joblib.load(MODEL_PATH)
crop_explainer = None


def _crop_explainer_instance():
    """Load SHAP only for Explainable AI, rather than every API request."""
    global crop_explainer
    if crop_explainer is None:
        import shap
        crop_explainer = shap.TreeExplainer(crop_model)
    return crop_explainer


def _build_input(
    nitrogen,
    phosphorus,
    potassium,
    temperature,
    humidity,
    ph,
    rainfall,
):
    return pd.DataFrame(
        [[
            nitrogen,
            phosphorus,
            potassium,
            temperature,
            humidity,
            ph,
            rainfall,
        ]],
        columns=FEATURE_NAMES,
    )


def predict_crop(
    nitrogen,
    phosphorus,
    potassium,
    temperature,
    humidity,
    ph,
    rainfall,
):
    input_data = _build_input(
        nitrogen,
        phosphorus,
        potassium,
        temperature,
        humidity,
        ph,
        rainfall,
    )

    return crop_model.predict(input_data)[0]


def predict_crop_with_explanation(
    nitrogen,
    phosphorus,
    potassium,
    temperature,
    humidity,
    ph,
    rainfall,
    top_n=7,
):
    input_data = _build_input(
        nitrogen,
        phosphorus,
        potassium,
        temperature,
        humidity,
        ph,
        rainfall,
    )

    # 1. Get the crop prediction.
    predicted_crop = crop_model.predict(input_data)[0]

    # 2. Get the predicted crop's model probability.
    probabilities = crop_model.predict_proba(input_data)[0]
    class_index = list(crop_model.classes_).index(predicted_crop)
    predicted_probability = float(probabilities[class_index])

    # 3. Calculate SHAP contributions.
    explanation = _crop_explainer_instance()(input_data)
    values = np.asarray(explanation.values)

    # Multiclass output is generally:
    # samples x features x classes.
    if values.ndim == 3:
        contributions = values[0, :, class_index]
    elif values.ndim == 2:
        contributions = values[0]
    else:
        raise ValueError(
            f"Unexpected SHAP output shape: {values.shape}"
        )

    # 4. Return the strongest contributions first.
    ranked_indices = np.argsort(np.abs(contributions))[::-1]
    feature_contributions = []

    for index in ranked_indices[:top_n]:
        value = float(contributions[index])

        feature_name = FEATURE_NAMES[index]

        feature_contributions.append({
            "feature": feature_name,
            "label": FEATURE_LABELS[feature_name],
            "input_value": float(input_data.iloc[0, index]),
            "shap_value": round(value, 6),
            "effect": (
                "supports_prediction"
                if value > 0
                else "pushes_away"
                if value < 0
                else "neutral"
            ),
        })

    return {
        "crop": str(predicted_crop),
        "predicted_probability": round(predicted_probability, 6),
        "explanation_method": "SHAP TreeExplainer",
        "feature_contributions": feature_contributions,
    }
