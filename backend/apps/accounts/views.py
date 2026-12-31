from django.contrib.auth import get_user_model
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .permissions import IsPlatformAdmin
from .serializers import RegisterSerializer, UserSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class StudentDashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from apps.learning.models import Lesson, LessonProgress, LessonBookmark
        from apps.practice.models import PracticeAttempt, ModelTestAttempt

        user = request.user
        total_lessons = Lesson.objects.filter(is_published=True).count()
        completed_lessons = LessonProgress.objects.filter(user=user, is_completed=True).count()
        bookmarked_lessons = LessonBookmark.objects.filter(user=user).count()

        practice_qs = PracticeAttempt.objects.filter(user=user)
        total_practiced = practice_qs.count()
        correct_practiced = practice_qs.filter(is_correct=True).count()

        test_qs = ModelTestAttempt.objects.filter(user=user, is_submitted=True).order_by("-submitted_at")
        avg_score = 0.0
        if test_qs.exists():
            avg_score = round(sum(t.score for t in test_qs) / test_qs.count(), 2)

        return Response({
            "total_lessons": total_lessons,
            "completed_lessons": completed_lessons,
            "completion_percent": round((completed_lessons / total_lessons) * 100, 1) if total_lessons else 0,
            "bookmarked_lessons": bookmarked_lessons,
            "total_mcqs_practiced": total_practiced,
            "mcq_accuracy_percent": round((correct_practiced / total_practiced) * 100, 1) if total_practiced else 0,
            "model_tests_taken": test_qs.count(),
            "average_model_test_score": avg_score,
            "recent_model_tests": [
                {
                    "id": t.id,
                    "title": t.model_test.title,
                    "score": t.score,
                    "total_marks": t.model_test.total_marks,
                    "submitted_at": t.submitted_at,
                }
                for t in test_qs[:5]
            ],
        })


class AdminStudentListView(generics.ListAPIView):
    queryset = User.objects.all().order_by("-created_at")
    serializer_class = UserSerializer
    permission_classes = [IsPlatformAdmin]
