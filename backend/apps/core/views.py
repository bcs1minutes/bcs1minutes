import hmac
import os

from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsPlatformAdmin
from apps.learning.models import Lesson, Subject, Topic
from apps.practice.models import MCQQuestion, ModelTest
from .models import SiteSetting

User = get_user_model()


class PublicStatsView(APIView):
    """Returns live homepage statistics from PostgreSQL/SQLite (never hardcoded)."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({
            "total_subjects": Subject.objects.filter(is_published=True).count(),
            "total_lessons": Lesson.objects.filter(is_published=True).count(),
            "total_mcqs": MCQQuestion.objects.filter(is_published=True).count(),
            "total_students": User.objects.filter(role=User.Role.STUDENT).count(),
            "total_model_tests": ModelTest.objects.filter(is_published=True).count(),
        })


class GlobalSearchView(APIView):
    """Fast Bengali & English global search across subjects, topics, lessons & MCQs."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        q = request.query_params.get("q", "").strip()
        if not q:
            return Response({"subjects": [], "topics": [], "lessons": [], "mcqs": []})

        subjects = Subject.objects.filter(is_published=True).filter(
            Q(name__icontains=q) | Q(description__icontains=q)
        )[:5]
        topics = Topic.objects.filter(is_published=True).filter(
            Q(title__icontains=q) | Q(description__icontains=q)
        ).select_related("section__subject")[:6]
        lessons = Lesson.objects.filter(is_published=True).filter(
            Q(title__icontains=q) | Q(summary__icontains=q)
        ).select_related("subject")[:8]
        mcqs = MCQQuestion.objects.filter(is_published=True, question_text__icontains=q)[:6]

        return Response({
            "subjects": [{"slug": s.slug, "name": s.name, "icon": s.icon} for s in subjects],
            "topics": [{"id": t.id, "title": t.title, "subject_slug": t.section.subject.slug} for t in topics],
            "lessons": [{"slug": l.slug, "title": l.title, "subject_name": l.subject.name} for l in lessons],
            "mcqs": [{"id": m.id, "question_text": m.question_text[:120], "subject": m.subject_id} for m in mcqs],
        })


class SiteSettingsView(APIView):
    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [IsPlatformAdmin()]

    def get(self, request):
        obj, _ = SiteSetting.objects.get_or_create(id=1)
        return Response({
            "site_name": obj.site_name,
            "tagline": obj.tagline,
            "adsense_enabled": obj.adsense_enabled,
            "adsense_client_id": obj.adsense_client_id,
            "ad_sidebar_code": obj.ad_sidebar_code,
            "ad_in_lesson_code": obj.ad_in_lesson_code,
            "ad_below_lesson_code": obj.ad_below_lesson_code,
        })

    def put(self, request):
        obj, _ = SiteSetting.objects.get_or_create(id=1)
        for field in (
            "site_name",
            "tagline",
            "adsense_enabled",
            "adsense_client_id",
            "ad_sidebar_code",
            "ad_in_lesson_code",
            "ad_below_lesson_code",
        ):
            if field in request.data:
                setattr(obj, field, request.data[field])
        obj.save()
        return Response({"ok": True})


class VerifyActionPasswordView(APIView):
    """Verifies ADMIN_ACTION_PASSWORD from backend/.env before Admin Edit/Delete actions."""
    permission_classes = [IsPlatformAdmin]

    def post(self, request):
        expected = os.getenv("ADMIN_ACTION_PASSWORD", "").strip()
        provided = str(request.data.get("password", "")).strip()
        if not expected:
            return Response({"ok": False, "detail": "ADMIN_ACTION_PASSWORD is not configured in .env"}, status=400)
        if hmac.compare_digest(provided, expected):
            return Response({"ok": True})
        return Response({"ok": False, "detail": "ভুল পাসওয়ার্ড! Edit/Delete অনুমোদিত নয়।"}, status=403)
