from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import IsAdminOrReadOnly
from .models import MCQBookmark, MCQQuestion, ModelTest, ModelTestAttempt, PracticeAttempt
from .serializers import (
    MCQAdminSerializer,
    MCQPublicSerializer,
    ModelTestAttemptSerializer,
    ModelTestListSerializer,
)


class MCQViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ["subject", "subject__slug", "topic", "lesson", "difficulty", "is_published"]
    search_fields = ["question_text", "bcs_year"]

    def get_queryset(self):
        qs = MCQQuestion.objects.select_related("subject", "topic").all().order_by("id")
        if not (self.request.user.is_authenticated and self.request.user.is_platform_admin):
            qs = qs.filter(is_published=True)
        if self.request.query_params.get("random") == "true":
            qs = qs.order_by("?")
        return qs

    def get_serializer_class(self):
        if self.request.user.is_authenticated and self.request.user.is_platform_admin and self.request.query_params.get("mode") == "admin":
            return MCQAdminSerializer
        if self.action in ("create", "update", "partial_update"):
            return MCQAdminSerializer
        return MCQPublicSerializer

    @action(detail=True, methods=["post"], permission_classes=[permissions.AllowAny])
    def check_answer(self, request, pk=None):
        """Securely verifies a single answer and returns explanation after submission."""
        question = self.get_object()
        selected = str(request.data.get("selected_option", "")).upper().strip()
        if selected not in ("A", "B", "C", "D"):
            return Response({"detail": "selected_option must be A, B, C, or D"}, status=status.HTTP_400_BAD_REQUEST)
        is_correct = selected == question.correct_option
        PracticeAttempt.objects.create(
            user=request.user if request.user.is_authenticated else None,
            question=question,
            selected_option=selected,
            is_correct=is_correct,
        )
        return Response({
            "question_id": question.id,
            "selected_option": selected,
            "correct_option": question.correct_option,
            "is_correct": is_correct,
            "explanation": question.explanation,
            "wrong_options_note": question.wrong_options_note,
        })

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def toggle_bookmark(self, request, pk=None):
        question = self.get_object()
        bm = MCQBookmark.objects.filter(user=request.user, question=question).first()
        if bm:
            bm.delete()
            return Response({"is_bookmarked": False})
        MCQBookmark.objects.create(user=request.user, question=question)
        return Response({"is_bookmarked": True}, status=status.HTTP_201_CREATED)


class ModelTestViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    queryset = ModelTest.objects.filter(is_published=True).prefetch_related("questions").order_by("-created_at")
    serializer_class = ModelTestListSerializer

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def start(self, request, pk=None):
        test = self.get_object()
        # Resume existing unsubmitted attempt if present
        attempt = ModelTestAttempt.objects.filter(
            user=request.user, model_test=test, is_submitted=False
        ).first()
        if not attempt:
            attempt = ModelTestAttempt.objects.create(user=request.user, model_test=test)
        questions = test.questions.filter(is_published=True)
        return Response({
            "attempt": ModelTestAttemptSerializer(attempt).data,
            "test": ModelTestListSerializer(test).data,
            "questions": MCQPublicSerializer(questions, many=True, context={"request": request}).data,
        })

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def save_progress(self, request, pk=None):
        test = self.get_object()
        attempt_id = request.data.get("attempt_id")
        attempt = ModelTestAttempt.objects.filter(
            id=attempt_id, user=request.user, model_test=test, is_submitted=False
        ).first()
        if not attempt:
            return Response({"detail": "Active attempt not found."}, status=status.HTTP_404_NOT_FOUND)
        if "answers" in request.data and isinstance(request.data["answers"], dict):
            attempt.answers = request.data["answers"]
        if "marked_for_review" in request.data and isinstance(request.data["marked_for_review"], list):
            attempt.marked_for_review = request.data["marked_for_review"]
        attempt.save()
        return Response({"ok": True, "saved_at": timezone.now()})

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def submit(self, request, pk=None):
        test = self.get_object()
        attempt_id = request.data.get("attempt_id")
        attempt = ModelTestAttempt.objects.filter(
            id=attempt_id, user=request.user, model_test=test
        ).first()
        if not attempt:
            return Response({"detail": "Attempt not found."}, status=status.HTTP_404_NOT_FOUND)

        if not attempt.is_submitted:
            if isinstance(request.data.get("answers"), dict):
                attempt.answers = request.data["answers"]
            correct = wrong = skipped = 0
            for q in test.questions.filter(is_published=True):
                sel = str(attempt.answers.get(str(q.id), "")).upper().strip()
                if not sel:
                    skipped += 1
                elif sel == q.correct_option:
                    correct += 1
                else:
                    wrong += 1
            score = round(correct * test.marks_per_question - wrong * test.negative_mark, 2)
            attempt.correct_count = correct
            attempt.wrong_count = wrong
            attempt.skipped_count = skipped
            attempt.score = score
            attempt.is_submitted = True
            attempt.submitted_at = timezone.now()
            attempt.save()

        review = []
        for q in test.questions.filter(is_published=True):
            sel = str(attempt.answers.get(str(q.id), "")).upper().strip()
            review.append({
                "id": q.id,
                "question_text": q.question_text,
                "options": [
                    {"key": "A", "text": q.option_a},
                    {"key": "B", "text": q.option_b},
                    {"key": "C", "text": q.option_c},
                    {"key": "D", "text": q.option_d},
                ],
                "selected_option": sel or None,
                "correct_option": q.correct_option,
                "is_correct": sel == q.correct_option if sel else False,
                "explanation": q.explanation,
            })

        return Response({
            "attempt": ModelTestAttemptSerializer(attempt).data,
            "total_marks": test.total_marks,
            "negative_mark": test.negative_mark,
            "review": review,
        })
