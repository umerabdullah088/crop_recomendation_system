from django.urls import path

from .views import (
    create_crop_cycle_view,
    crop_cycle_list_view,
    crop_cycle_detail_view,
    update_fertilizer_application_view,
    predict_and_create_crop_cycle,
    recommend_fertilizer_view
    , register_view, login_view, logout_view, current_user_view, profile_view,
    marketplace_listings_view, marketplace_listing_detail_view, marketplace_purchase_view, marketplace_orders_view,
    diagnose_leaf_disease_view, farm_fields_view, update_crop_cycle_status_view, extract_soil_report_view
)


urlpatterns = [
    path("auth/register/", register_view, name="register"),
    path("auth/login/", login_view, name="login"),
    path("auth/logout/", logout_view, name="logout"),
    path("auth/me/", current_user_view, name="current_user"),
    path("auth/profile/", profile_view, name="profile"),
    path("marketplace/listings/", marketplace_listings_view, name="marketplace_listings"),
    path("marketplace/listings/<int:listing_id>/", marketplace_listing_detail_view, name="marketplace_listing_detail"),
    path("marketplace/listings/<int:listing_id>/purchase/", marketplace_purchase_view, name="marketplace_purchase"),
    path("marketplace/orders/", marketplace_orders_view, name="marketplace_orders"),
    path("disease/diagnose/", diagnose_leaf_disease_view, name="diagnose_leaf_disease"),
    path("fields/", farm_fields_view, name="farm_fields"),
    path("soil-report/extract/", extract_soil_report_view, name="extract_soil_report"),
    path("<int:cycle_id>/status/", update_crop_cycle_status_view, name="update_crop_cycle_status"),
    path(
        "",
        crop_cycle_list_view,
        name="crop_cycle_list",
    ),

    path(
        "create/",
        create_crop_cycle_view,
        name="create_crop_cycle",
    ),
 path(
    "<int:cycle_id>/fertilizer/<int:application_id>/recommend/",
    recommend_fertilizer_view,
    name="recommend_fertilizer",
),
    path(
        "<int:cycle_id>/",
        crop_cycle_detail_view,
        name="crop_cycle_detail",
    ),
    path(
    "fertilizer/<int:application_id>/",
    update_fertilizer_application_view,
    name="update_fertilizer_application",
),

path(
    "predict/",
    predict_and_create_crop_cycle,
    name="predict_and_create_crop_cycle",
),

]
