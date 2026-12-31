from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import MCQViewSet, ModelTestViewSet

router = DefaultRouter()
router.register("mcqs", MCQViewSet, basename="mcq")
router.register("model-tests", ModelTestViewSet, basename="model-test")

urlpatterns = [
    path("", include(router.urls)),
]
