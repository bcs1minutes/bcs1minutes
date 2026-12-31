from rest_framework import serializers

from .models import MCQBookmark, MCQQuestion, ModelTest, ModelTestAttempt


class MCQPublicSerializer(serializers.ModelSerializer):
    """SECURITY: Never exposes correct_option or explanation before submission."""
    subject_name = serializers.CharField(source="subject.name", read_only=True)
    options = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()

    class Meta:
        model = MCQQuestion
        fields = (
            "id",
            "subject",
            "subject_name",
            "topic",
            "lesson",
            "question_text",
            "options",
            "difficulty",
            "bcs_year",
            "is_bookmarked",
        )

    def get_options(self, obj):
        return [
            {"key": "A", "text": obj.option_a},
            {"key": "B", "text": obj.option_b},
            {"key": "C", "text": obj.option_c},
            {"key": "D", "text": obj.option_d},
        ]

    def get_is_bookmarked(self, obj):
        req = self.context.get("request")
        if not req or not req.user.is_authenticated:
            return False
        return MCQBookmark.objects.filter(user=req.user, question=obj).exists()


class MCQAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = MCQQuestion
        fields = "__all__"


class ModelTestListSerializer(serializers.ModelSerializer):
    question_count = serializers.IntegerField(source="questions.count", read_only=True)
    total_marks = serializers.FloatField(read_only=True)
    subject_name = serializers.CharField(source="subject.name", read_only=True, default="")

    class Meta:
        model = ModelTest
        fields = (
            "id",
            "title",
            "slug",
            "test_type",
            "subject",
            "subject_name",
            "description",
            "duration_minutes",
            "marks_per_question",
            "negative_mark",
            "question_count",
            "total_marks",
            "is_published",
        )


class ModelTestAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModelTestAttempt
        fields = (
            "id",
            "model_test",
            "answers",
            "marked_for_review",
            "started_at",
            "submitted_at",
            "is_submitted",
            "correct_count",
            "wrong_count",
            "skipped_count",
            "score",
        )
        read_only_fields = ("id", "started_at", "submitted_at", "is_submitted", "correct_count", "wrong_count", "skipped_count", "score")
