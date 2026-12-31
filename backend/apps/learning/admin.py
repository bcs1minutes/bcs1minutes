from django.contrib import admin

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


class LessonContentBlockInline(admin.StackedInline):
    model = LessonContentBlock
    extra = 1
    ordering = ("order", "id")


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "marks", "order", "is_published")
    list_editable = ("order", "is_published")
    search_fields = ("name", "slug", "description")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ("title", "subject", "order", "is_published")
    list_filter = ("subject", "is_published")
    search_fields = ("title", "slug")


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ("title", "section", "order", "is_published")
    list_filter = ("section__subject", "is_published")
    search_fields = ("title", "slug")


@admin.register(Subtopic)
class SubtopicAdmin(admin.ModelAdmin):
    list_display = ("title", "topic", "order", "is_published")
    list_filter = ("topic__section__subject", "is_published")
    search_fields = ("title", "slug")


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ("title", "subject", "topic", "read_time", "is_featured", "is_published", "order", "updated_at")
    list_filter = ("subject", "is_featured", "is_published")
    list_editable = ("order", "is_featured", "is_published")
    search_fields = ("title", "slug", "summary", "youtube_url")
    inlines = [LessonContentBlockInline]
    fieldsets = (
        ("মূল তথ্য (Core Info)", {
            "fields": ("subject", "section", "topic", "subtopic", "title", "slug", "summary", "read_time"),
        }),
        ("শর্ট নোট ও ভিডিও ক্লাস (Short Note & Video)", {
            "fields": ("important_notes", "youtube_url"),
            "description": "YouTube লিংকটি যেকোনো সময় পরিবর্তন করে সেভ করলে লেসন পেজে সাথে সাথে আপডেট হবে।",
        }),
        ("প্রকাশনা ও SEO", {
            "fields": ("order", "is_featured", "is_published", "seo_title", "seo_description"),
        }),
    )


@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = ("user", "lesson", "is_completed", "viewed_at")
    list_filter = ("is_completed",)


@admin.register(LessonBookmark)
class LessonBookmarkAdmin(admin.ModelAdmin):
    list_display = ("user", "lesson", "created_at")
