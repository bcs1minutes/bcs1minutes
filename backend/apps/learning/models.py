from django.conf import settings
from django.db import models
from django.utils.text import slugify


class OrderedPublishedModel(models.Model):
    order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
        ordering = ["order", "id"]


class Subject(OrderedPublishedModel):
    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=160, unique=True)
    icon = models.CharField(max_length=30, default="📘")
    marks = models.CharField(max_length=40, blank=True)
    description = models.TextField(blank=True)
    seo_title = models.CharField(max_length=180, blank=True)
    seo_description = models.TextField(blank=True)

    def __str__(self) -> str:
        return self.name


class Section(OrderedPublishedModel):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name="sections")
    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200)
    description = models.TextField(blank=True)

    class Meta(OrderedPublishedModel.Meta):
        unique_together = ("subject", "slug")

    def __str__(self) -> str:
        return f"{self.subject.name} / {self.title}"


class Topic(OrderedPublishedModel):
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name="topics")
    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200)
    description = models.TextField(blank=True)

    class Meta(OrderedPublishedModel.Meta):
        unique_together = ("section", "slug")

    def __str__(self) -> str:
        return self.title


class Subtopic(OrderedPublishedModel):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="subtopics")
    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200)

    class Meta(OrderedPublishedModel.Meta):
        unique_together = ("topic", "slug")

    def __str__(self) -> str:
        return self.title


class Lesson(OrderedPublishedModel):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name="lessons")
    section = models.ForeignKey(Section, on_delete=models.SET_NULL, null=True, blank=True, related_name="lessons")
    topic = models.ForeignKey(Topic, on_delete=models.SET_NULL, null=True, blank=True, related_name="lessons")
    subtopic = models.ForeignKey(Subtopic, on_delete=models.SET_NULL, null=True, blank=True, related_name="lessons")

    title = models.CharField(max_length=240)
    slug = models.SlugField(max_length=260, unique=True)
    summary = models.TextField(blank=True)
    read_time = models.CharField(max_length=40, default="৪ মিনিট")
    youtube_url = models.URLField(
        blank=True,
        default="https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        help_text="YouTube video link (e.g. https://www.youtube.com/watch?v=...) editable anytime from admin.",
    )
    important_notes = models.JSONField(default=list, blank=True)
    is_featured = models.BooleanField(default=False)

    seo_title = models.CharField(max_length=200, blank=True)
    seo_description = models.TextField(blank=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title, allow_unicode=True)[:240]
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.title


class LessonContentBlock(models.Model):
    class BlockType(models.TextChoices):
        HEADING = "heading", "Heading"
        PARAGRAPH = "paragraph", "Paragraph"
        DEFINITION = "definition", "Definition"
        EXAMPLE = "example", "Example"
        TABLE = "table", "Table"
        NOTE = "note", "Important Note"
        LIST = "list", "List"
        CODE = "code", "Code"
        IMAGE = "image", "Image"

    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="blocks")
    block_type = models.CharField(max_length=20, choices=BlockType.choices, default=BlockType.PARAGRAPH)
    title = models.CharField(max_length=200, blank=True)
    content = models.TextField(help_text="Markdown, plain Bengali/English text, or JSON for tables/lists.")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self) -> str:
        return f"{self.lesson.title} [{self.block_type} #{self.order}]"


class LessonProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="lesson_progress")
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="progress_records")
    is_completed = models.BooleanField(default=True)
    viewed_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "lesson")


class LessonBookmark(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="lesson_bookmarks")
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="bookmarks")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "lesson")
