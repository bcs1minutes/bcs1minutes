from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/v1/auth/", include("apps.accounts.urls")),
    path("api/v1/learning/", include("apps.learning.urls")),
    path("api/v1/practice/", include("apps.practice.urls")),
    path("api/v1/core/", include("apps.core.urls")),
]
