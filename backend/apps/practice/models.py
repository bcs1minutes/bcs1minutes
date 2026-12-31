from django.conf import settings
from django.db import models

from apps.learning.models import Lesson, Subject, Topic


class MCQQuestion(models.Model):
    class Difficulty(models.TextChoices):
        EASY = "easy", "Easy"
        MEDIUM = "medium", "Medium"
        HARD = "hard", "Hard"

    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name="mcqs")
    topic = models.ForeignKey(Topic, on_delete=models.SET_NULL, null=True, blank=True, related_name="mcqs")
    lesson = models.ForeignKey(Lesson, on_delete=models.SET_NULL, null=True, blank=True, related_name="mcqs")

    question_text = models.TextField()
    option_a = models.CharField(max_length=400)
    option_b = models.CharField(max_length=400)
    option_c = models.CharField(max_length=400)
    option_d = models.CharField(max_length=400)
    correct_option = models.CharField(max_length=1, choices=[("A", "A"), ("B", "B"), ("C", "C"), ("D", "D")])
    explanation = models.TextField(blank=True)
    wrong_options_note = models.TextField(blank=True)
    difficulty = models.CharField(max_length=12, choices=Difficulty.choices, default=Difficulty.MEDIUM)
    bcs_year = models.CharField(max_length=40, blank=True, help_text="e.g., 44th BCS")
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.question_text[:80]


class MCQBookmark(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mcq_bookmarks")
    question = models.ForeignKey(MCQQuestion, on_delete=models.CASCADE, related_name="bookmarks")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "question")


class PracticeAttempt(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="practice_attempts", null=True, blank=True)
    question = models.ForeignKey(MCQQuestion, on_delete=models.CASCADE, related_name="attempts")
    selected_option = models.CharField(max_length=1)
    is_correct = models.BooleanField()
    created_at = models.DateTimeField(auto_now_add=True)


class ModelTest(models.Model):
    class TestType(models.TextChoices):
        FULL = "full", "Full-Length BCS"
        SUBJECT = "subject", "Subject-wise"
        CUSTOM = "custom", "Custom"

    title = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True)
    test_type = models.CharField(max_length=20, choices=TestType.choices, default=TestType.SUBJECT)
    subject = models.ForeignKey(Subject, on_delete=models.SET_NULL, null=True, blank=True, related_name="model_tests")
    description = models.TextField(blank=True)
    duration_minutes = models.PositiveIntegerField(default=30)
    marks_per_question = models.FloatField(default=1.0)
    negative_mark = models.FloatField(default=0.5)
    questions = models.ManyToManyField(MCQQuestion, related_name="model_tests", blank=True)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def total_marks(self) -> float:
        return round(self.questions.count() * self.marks_per_question, 2)

    def __str__(self) -> str:
        return self.title


class ModelTestAttempt(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="model_test_attempts")
    model_test = models.ForeignKey(ModelTest, on_delete=models.CASCADE, related_name="attempts")
    answers = models.JSONField(default=dict, blank=True, help_text="Map of question_id -> selected option A/B/C/D")
    marked_for_review = models.JSONField(default=list, blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    is_submitted = models.BooleanField(default=False)

    correct_count = models.PositiveIntegerField(default=0)
    wrong_count = models.PositiveIntegerField(default=0)
    skipped_count = models.PositiveIntegerField(default=0)
    score = models.FloatField(default=0.0)
