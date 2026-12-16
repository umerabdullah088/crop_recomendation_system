from django.contrib import admin
from django.conf import settings
from django.http import FileResponse, Http404
from django.urls import include, path


def frontend_app_view(request):
    index_file = settings.STATIC_ROOT / 'frontend' / 'index.html'
    if not index_file.exists():
        raise Http404('The frontend build is not available.')
    return FileResponse(index_file.open('rb'), content_type='text/html')


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("crop_cycle.urls")),
    path("api/crop-cycles/", include("crop_cycle.urls")),
    path("crop-cycles/", include("crop_cycle.urls")),
    path("", frontend_app_view),
]
