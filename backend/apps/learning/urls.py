from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import LessonViewSet, SectionViewSet, SubjectViewSet, SubtopicViewSet, TopicViewSet

router = DefaultRouter()
router.register("subjects", SubjectViewSet, basename="subject")
router.register("sections", SectionViewSet, basename="section")
router.register("topics", TopicViewSet, basename="topic")
router.register("subtopics", SubtopicViewSet, basename="subtopic")
router.register("lessons", LessonViewSet, basename="lesson")

urlpatterns = [
    path("", include(router.urls)),
]
