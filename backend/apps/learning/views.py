from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import IsAdminOrReadOnly
from .models import Lesson, LessonBookmark, LessonProgress, Section, Subject, Subtopic, Topic
from .serializers import (
    LessonDetailSerializer,
    LessonSummarySerializer,
    SectionSerializer,
    SubjectDetailSerializer,
    SubjectListSerializer,
    SubtopicSerializer,
    TopicSerializer,
)


class SubjectViewSet(viewsets.ModelViewSet):
    lookup_field = "slug"
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = Subject.objects.all()
        if not (self.request.user.is_authenticated and self.request.user.is_platform_admin):
            qs = qs.filter(is_published=True)
        return qs

    def get_serializer_class(self):
        if self.action == "retrieve":
            return SubjectDetailSerializer
        return SubjectListSerializer


class SectionViewSet(viewsets.ModelViewSet):
    queryset = Section.objects.select_related("subject").all()
    serializer_class = SectionSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ["subject", "is_published"]


class TopicViewSet(viewsets.ModelViewSet):
    queryset = Topic.objects.select_related("section", "section__subject").all()
    serializer_class = TopicSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ["section", "is_published"]


class SubtopicViewSet(viewsets.ModelViewSet):
    queryset = Subtopic.objects.select_related("topic").all()
    serializer_class = SubtopicSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ["topic", "is_published"]


class LessonViewSet(viewsets.ModelViewSet):
    lookup_field = "slug"
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ["subject", "subject__slug", "section", "topic", "is_featured", "is_published"]
    search_fields = ["title", "summary"]

    def get_queryset(self):
        qs = Lesson.objects.select_related("subject", "section", "topic").prefetch_related("blocks")
        if not (self.request.user.is_authenticated and self.request.user.is_platform_admin):
            qs = qs.filter(is_published=True)
        return qs

    def get_serializer_class(self):
        if self.action == "list":
            return LessonSummarySerializer
        return LessonDetailSerializer

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def toggle_complete(self, request, slug=None):
        lesson = self.get_object()
        prog, created = LessonProgress.objects.get_or_create(user=request.user, lesson=lesson)
        if not created:
            prog.is_completed = not prog.is_completed
            prog.save()
        return Response({"is_completed": prog.is_completed})

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def toggle_bookmark(self, request, slug=None):
        lesson = self.get_object()
        bm = LessonBookmark.objects.filter(user=request.user, lesson=lesson).first()
        if bm:
            bm.delete()
            return Response({"is_bookmarked": False})
        LessonBookmark.objects.create(user=request.user, lesson=lesson)
        return Response({"is_bookmarked": True}, status=status.HTTP_201_CREATED)
