from rest_framework import serializers

from .models import (
    Lesson,
    LessonBookmark,
    LessonContentBlock,
    LessonProgress,
    Section,
    Subject,
    Subtopic,
    Topic,
)


class LessonContentBlockSerializer(serializers.ModelSerializer):
    class Meta:
        model = LessonContentBlock
        fields = ("id", "block_type", "title", "content", "order")


class LessonSummarySerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source="subject.name", read_only=True)
    subject_slug = serializers.CharField(source="subject.slug", read_only=True)
    topic_title = serializers.CharField(source="topic.title", read_only=True, default="")

    class Meta:
        model = Lesson
        fields = (
            "id",
            "title",
            "slug",
            "summary",
            "read_time",
            "subject",
            "subject_name",
            "subject_slug",
            "topic",
            "topic_title",
            "is_featured",
            "is_published",
            "order",
            "updated_at",
        )


class LessonDetailSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source="subject.name", read_only=True)
    subject_slug = serializers.CharField(source="subject.slug", read_only=True)
    subject_icon = serializers.CharField(source="subject.icon", read_only=True)
    section_title = serializers.CharField(source="section.title", read_only=True, default="")
    topic_title = serializers.CharField(source="topic.title", read_only=True, default="")
    subtopic_title = serializers.CharField(source="subtopic.title", read_only=True, default="")
    blocks = LessonContentBlockSerializer(many=True, required=False)
    previous_lesson = serializers.SerializerMethodField()
    next_lesson = serializers.SerializerMethodField()
    is_completed = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()

    class Meta:
        model = Lesson
        fields = (
            "id",
            "title",
            "slug",
            "summary",
            "read_time",
            "youtube_url",
            "important_notes",
            "is_featured",
            "is_published",
            "order",
            "subject",
            "subject_name",
            "subject_slug",
            "subject_icon",
            "section",
            "section_title",
            "topic",
            "topic_title",
            "subtopic",
            "subtopic_title",
            "seo_title",
            "seo_description",
            "blocks",
            "previous_lesson",
            "next_lesson",
            "is_completed",
            "is_bookmarked",
            "created_at",
            "updated_at",
        )

    def _ordered_subject_lessons(self, obj):
        return list(
            Lesson.objects.filter(subject=obj.subject, is_published=True)
            .order_by("order", "id")
            .values("id", "slug", "title")
        )

    def get_previous_lesson(self, obj):
        items = self._ordered_subject_lessons(obj)
        for idx, item in enumerate(items):
            if item["id"] == obj.id and idx > 0:
                prev_item = items[idx - 1]
                return {"slug": prev_item["slug"], "title": prev_item["title"]}
        return None

    def get_next_lesson(self, obj):
        items = self._ordered_subject_lessons(obj)
        for idx, item in enumerate(items):
            if item["id"] == obj.id and idx < len(items) - 1:
                next_item = items[idx + 1]
                return {"slug": next_item["slug"], "title": next_item["title"]}
        return None

    def get_is_completed(self, obj):
        req = self.context.get("request")
        if not req or not req.user.is_authenticated:
            return False
        return LessonProgress.objects.filter(user=req.user, lesson=obj, is_completed=True).exists()

    def get_is_bookmarked(self, obj):
        req = self.context.get("request")
        if not req or not req.user.is_authenticated:
            return False
        return LessonBookmark.objects.filter(user=req.user, lesson=obj).exists()

    def create(self, validated_data):
        blocks = validated_data.pop("blocks", [])
        lesson = Lesson.objects.create(**validated_data)
        for idx, b in enumerate(blocks):
            LessonContentBlock.objects.create(lesson=lesson, order=b.get("order", idx), **{k: v for k, v in b.items() if k != "order"})
        return lesson

    def update(self, instance, validated_data):
        blocks = validated_data.pop("blocks", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if blocks is not None:
            instance.blocks.all().delete()
            for idx, b in enumerate(blocks):
                LessonContentBlock.objects.create(lesson=instance, order=b.get("order", idx), **{k: v for k, v in b.items() if k != "order"})
        return instance


class SubtopicSerializer(serializers.ModelSerializer):
    lessons = LessonSummarySerializer(many=True, read_only=True)

    class Meta:
        model = Subtopic
        fields = ("id", "topic", "title", "slug", "order", "is_published", "lessons")


class TopicSerializer(serializers.ModelSerializer):
    subtopics = SubtopicSerializer(many=True, read_only=True)
    lessons = LessonSummarySerializer(many=True, read_only=True)

    class Meta:
        model = Topic
        fields = ("id", "section", "title", "slug", "description", "order", "is_published", "subtopics", "lessons")


class SectionSerializer(serializers.ModelSerializer):
    topics = TopicSerializer(many=True, read_only=True)

    class Meta:
        model = Section
        fields = ("id", "subject", "title", "slug", "description", "order", "is_published", "topics")


class SubjectListSerializer(serializers.ModelSerializer):
    lessons_count = serializers.SerializerMethodField()
    topics_count = serializers.SerializerMethodField()
    completed_count = serializers.SerializerMethodField()

    class Meta:
        model = Subject
        fields = (
            "id",
            "name",
            "slug",
            "icon",
            "marks",
            "description",
            "seo_title",
            "seo_description",
            "order",
            "is_published",
            "lessons_count",
            "topics_count",
            "completed_count",
        )

    def get_lessons_count(self, obj):
        return obj.lessons.filter(is_published=True).count()

    def get_topics_count(self, obj):
        return Topic.objects.filter(section__subject=obj, is_published=True).count()

    def get_completed_count(self, obj):
        req = self.context.get("request")
        if not req or not req.user.is_authenticated:
            return 0
        return LessonProgress.objects.filter(user=req.user, lesson__subject=obj, is_completed=True).count()


class SubjectDetailSerializer(SubjectListSerializer):
    sections = SectionSerializer(many=True, read_only=True)
    lessons = LessonSummarySerializer(many=True, read_only=True)

    class Meta(SubjectListSerializer.Meta):
        fields = SubjectListSerializer.Meta.fields + ("sections", "lessons")
