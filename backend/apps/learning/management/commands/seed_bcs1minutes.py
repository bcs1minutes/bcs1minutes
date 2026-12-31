import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from apps.learning.models import Lesson, LessonContentBlock, Section, Subject, Subtopic, Topic
from apps.practice.models import MCQQuestion, ModelTest

User = get_user_model()

DEFAULT_YOUTUBE_URL = "https://www.youtube.com/watch?v=aqz-KE-bpKQ"


class Command(BaseCommand):
    help = (
        "Seed BCS1Minutes database safely (idempotent, never deletes existing data) "
        "with subjects, Bangladesh Affairs lessons, default YouTube URLs, MCQs, and a model test."
    )

    def _ensure_lesson_blocks(self, lesson: Lesson, blocks: list[tuple[str, str, str, int]], force_if_minimal: bool = False):
        existing_count = lesson.blocks.count()
        if existing_count == 0 or (force_if_minimal and existing_count <= 5):
            if existing_count > 0:
                existing_orders = set(lesson.blocks.values_list("order", flat=True))
                for btype, title, content, order in blocks:
                    if order not in existing_orders:
                        LessonContentBlock.objects.create(
                            lesson=lesson,
                            block_type=btype,
                            title=title,
                            content=content,
                            order=order,
                        )
            else:
                for btype, title, content, order in blocks:
                    LessonContentBlock.objects.create(
                        lesson=lesson,
                        block_type=btype,
                        title=title,
                        content=content,
                        order=order,
                    )

    def handle(self, *args, **options):
        # Admin account synced from backend/.env (ADMIN_EMAIL & ADMIN_PASSWORD)
        admin_email = os.getenv("ADMIN_EMAIL", "admin@bcs1minutes.com").strip()
        admin_password = os.getenv("ADMIN_PASSWORD", "ChangeMe@12345").strip()
        admin_user = User.objects.filter(email=admin_email).first()
        if not admin_user:
            User.objects.create_superuser(
                email=admin_email,
                username=admin_email.split("@")[0] or "admin",
                password=admin_password,
                full_name="BCS1Minutes Admin",
                role=User.Role.ADMIN,
            )
            self.stdout.write(self.style.SUCCESS(f"Created admin account from .env: {admin_email}"))
        elif os.getenv("ADMIN_PASSWORD"):
            admin_user.set_password(admin_password)
            admin_user.role = User.Role.ADMIN
            admin_user.is_staff = True
            admin_user.is_superuser = True
            admin_user.save(update_fields=["password", "role", "is_staff", "is_superuser"])
            self.stdout.write(self.style.SUCCESS(f"Synced admin password from .env for: {admin_email}"))

        subjects_data = [
            ("bangladesh-affairs", "বাংলাদেশ বিষয়াবলি", "🇧🇩", "৩০ নম্বর", "সংবিধান, মুক্তিযুদ্ধ, ইতিহাস, অর্থনীতি, ভৌগোলিক পরিচিতি ও শাসনব্যবস্থা।"),
            ("bangla-language-literature", "বাংলা ভাষা ও সাহিত্য", "📘", "৩৫ নম্বর", "ব্যাকরণ, প্রাচীন-মধ্য ও আধুনিক যুগের বাংলা সাহিত্য।"),
            ("english-language-literature", "English Language & Literature", "📗", "৩৫ নম্বর", "Grammar, Vocabulary, Literary Terms ও গুরুত্বপূর্ণ লেখক।"),
            ("international-affairs", "আন্তর্জাতিক বিষয়াবলি", "🌍", "২০ নম্বর", "বৈশ্বিক রাজনীতি, জাতিসংঘ, চুক্তি ও সাম্প্রতিক বিশ্ব।"),
            ("general-science", "সাধারণ বিজ্ঞান", "🔬", "১৫ নম্বর", "ভৌতবিজ্ঞান, জীববিজ্ঞান ও আধুনিক বিজ্ঞান।"),
            ("computer-ict", "কম্পিউটার ও তথ্যপ্রযুক্তি", "💻", "১৫ নম্বর", "হার্ডওয়্যার, সফটওয়্যার, নেটওয়ার্কিং ও সাইবার নিরাপত্তা।"),
            ("mathematical-reasoning", "গাণিতিক যুক্তি", "➗", "১৫ নম্বর", "পাটিগণিত, বীজগণিত ও জ্যামিতির সূত্র ও কৌশল।"),
            ("mental-ability", "মানসিক দক্ষতা", "🧠", "১৫ নম্বর", "যৌক্তিক বিচার, সমস্যা সমাধান ও সংখ্যাগত দক্ষতা।"),
            ("geography-environment", "ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা", "🗺️", "১০ নম্বর", "বাংলাদেশ ও বিশ্বের ভূগোল, জলবায়ু ও দুর্যোগ ব্যবস্থাপনা।"),
            ("ethics-good-governance", "নৈতিকতা, মূল্যবোধ ও সুশাসন", "⚖️", "১০ নম্বর", "সুশাসন, মূল্যবোধ, নৈতিকতা ও জবাবদিহিতা।"),
        ]

        subject_map = {}
        for idx, (slug, name, icon, marks, desc) in enumerate(subjects_data):
            sub, _ = Subject.objects.get_or_create(
                slug=slug,
                defaults={"name": name, "icon": icon, "marks": marks, "description": desc, "order": idx},
            )
            subject_map[slug] = sub

        # Hierarchical content for বাংলাদেশ বিষয়াবলি
        bd = subject_map["bangladesh-affairs"]
        sec_const, _ = Section.objects.get_or_create(
            subject=bd,
            slug="constitution-and-governance",
            defaults={
                "title": "বাংলাদেশের সংবিধান ও শাসনব্যবস্থা",
                "description": "সংবিধানের ইতিহাস, মূলনীতি, মৌলিক অধিকার, সংশোধনী ও রাষ্ট্রীয় অঙ্গসমূহ।",
                "order": 1,
            },
        )
        topic_const, _ = Topic.objects.get_or_create(
            section=sec_const,
            slug="constitution-basics",
            defaults={
                "title": "সংবিধানের মৌলিক ধারণা",
                "description": "প্রণয়ন প্রক্রিয়া, বৈশিষ্ট্য, ভাগ, তফসিল ও গুরুত্বপূর্ণ অনুচ্ছেদ।",
                "order": 1,
            },
        )
        subtopic_const, _ = Subtopic.objects.get_or_create(
            topic=topic_const,
            slug="intro-to-constitution",
            defaults={"title": "সংবিধান পরিচিতি", "order": 1},
        )

        # 1. PRIMARY RICH LESSON: বাংলাদেশের সংবিধান কী? (Required slug preserved!)
        const_notes = [
            "গৃহীত হয়: ৪ নভেম্বর ১৯৭২ (জাতীয় সংবিধান দিবস); কার্যকর হয়: ১৬ ডিসেম্বর ১৯৭২।",
            "সংবিধান প্রণয়ন কমিটির সভাপতি ছিলেন ড. কামাল হোসেন (মোট সদস্য: ৩৪ জন, একমাত্র নারী সদস্য: বেগম রাজিয়া বানু)।",
            "গঠন কাঠামো মনে রাখুন: ১টি প্রস্তাবনা, ১১টি ভাগ, ১৫৩টি অনুচ্ছেদ ও ৭টি তফসিল।",
            "হস্তলিখিত মূল সংবিধানের প্রধান লেখক আবদুর রউফ এবং অঙ্গসজ্জা করেন শিল্পাচার্য জয়নুল আবেদিনের নেতৃত্বে শিল্পীরা।",
            "বিসিএস-এ বারবার আসা অনুচ্ছেদ: ২৭ (সমতা), ৩৯ (বাক-স্বাধীনতা), ৭০ (ফ্লোর ক্রসিং), ১১৮ (নির্বাচন কমিশন), ১৩৭ (PSC)।",
        ]
        demo_lesson, _ = Lesson.objects.get_or_create(
            slug="constitution-of-bangladesh",
            defaults={
                "subject": bd,
                "section": sec_const,
                "topic": topic_const,
                "subtopic": subtopic_const,
                "title": "বাংলাদেশের সংবিধান কী? – সহজ পরিচিতি ও গুরুত্বপূর্ণ অনুচ্ছেদ",
                "summary": "বাংলাদেশের সর্বোচ্চ আইন সংবিধানের প্রণয়ন ইতিহাস, বৈশিষ্ট্য, ভাগ, অনুচ্ছেদ, তফসিল এবং বিসিএস প্রিলিমিনারি ও লিখিত পরীক্ষার জন্য প্রয়োজনীয় সব তথ্য এক নজরে।",
                "read_time": "৬ মিনিট",
                "youtube_url": DEFAULT_YOUTUBE_URL,
                "is_featured": True,
                "order": 1,
                "important_notes": const_notes,
                "seo_title": "বাংলাদেশের সংবিধান কী? – সহজ পরিচিতি | BCS1Minutes",
                "seo_description": "সহজ বাংলায় বাংলাদেশের সংবিধানের ইতিহাস, মূলনীতি, কাঠামো ও গুরুত্বপূর্ণ অনুচ্ছেদসমূহ।",
            },
        )
        # Safely backfill missing youtube_url or notes without overwriting custom admin edits
        changed = False
        if not demo_lesson.youtube_url:
            demo_lesson.youtube_url = DEFAULT_YOUTUBE_URL
            changed = True
        if not demo_lesson.important_notes:
            demo_lesson.important_notes = const_notes
            changed = True
        if changed:
            demo_lesson.save(update_fields=["youtube_url", "important_notes"])

        constitution_blocks = [
            ("heading", "", "সংবিধান কী?", 0),
            (
                "definition",
                "সংবিধানের সংজ্ঞা",
                "সংবিধান হলো একটি রাষ্ট্র পরিচালনার সর্বোচ্চ মৌলিক আইন, যেখানে রাষ্ট্রের ধরন, সরকারের ক্ষমতা, নাগরিকের মৌলিক অধিকার ও কর্তব্য এবং রাষ্ট্রীয় প্রতিষ্ঠানসমূহের কাঠামো সুস্পষ্টভাবে নির্ধারিত থাকে। বাংলাদেশের সংবিধান একটি লিখিত, দুষ্পরিবর্তনীয় এবং এককেন্দ্রিক রাষ্ট্রব্যবস্থার সংবিধান।",
                1,
            ),
            (
                "paragraph",
                "",
                "কোনো দেশের অন্যান্য সাধারণ আইন, বিধি বা প্রবিধান সংবিধানের সাথে সাংঘর্ষিক হতে পারে না। বাংলাদেশের সংবিধানের ৭(২) নম্বর অনুচ্ছেদ অনুযায়ী, এই সংবিধান প্রজাতন্ত্রের সর্বোচ্চ আইন এবং অন্য কোনো আইন যদি এর সাথে অসামঞ্জস্য হয়, তবে সেই আইনের যতখানি অসামঞ্জস্যপূর্ণ ততখানি বাতিল বলে গণ্য হবে।",
                2,
            ),
            ("heading", "", "সংবিধান প্রণয়নের সংক্ষিপ্ত ইতিহাস", 3),
            (
                "paragraph",
                "",
                "মহান মুক্তিযুদ্ধের পর স্বাধীন বাংলাদেশের শাসনব্যবস্থা পরিচালনার জন্য ১৯৭২ সালের ১১ জানুয়ারি বঙ্গবন্ধু শেখ মুজিবুর রহমান 'অস্থায়ী সংবিধান আদেশ' জারি করেন। পরবর্তীতে ২৩ মার্চ ১৯৭২ তারিখে গণপরিষদ আদেশ জারি করে ৪৩০ জন সদস্য নিয়ে গণপরিষদ গঠিত হয়।",
                4,
            ),
            (
                "list",
                "প্রণয়ন প্রক্রিয়ার গুরুত্বপূর্ণ ধাপসমূহ",
                "১১ জানুয়ারি ১৯৭২: অস্থায়ী সংবিধান আদেশ জারি ও সংসদীয় সরকার ব্যবস্থা প্রবর্তন।\n"
                "১১ এপ্রিল ১৯৭২: ড. কামাল হোসেনকে সভাপতি করে ৩৪ সদস্যের খসড়া সংবিধান প্রণয়ন কমিটি গঠন (একমাত্র বিরোধী দলীয় সদস্য ছিলেন সুরঞ্জিত সেনগুপ্ত এবং একমাত্র নারী সদস্য বেগম রাজিয়া বানু)।\n"
                "১২ অক্টোবর ১৯৭২: গণপরিষদে খসড়া সংবিধান বিল আকারে উত্থাপন করা হয়।\n"
                "৪ নভেম্বর ১৯৭২: গণপরিষদে বাংলাদেশের সংবিধান চূড়ান্তভাবে গৃহীত হয় (বর্তমানে জাতীয় সংবিধান দিবস)।\n"
                "১৬ ডিসেম্বর ১৯৭২: প্রথম বিজয় দিবস থেকে সংবিধান আনুষ্ঠানিকভাবে কার্যকর হয়।",
                5,
            ),
            ("heading", "", "বাংলাদেশের সংবিধানের প্রধান বৈশিষ্ট্য", 6),
            (
                "list",
                "মনে রাখার মতো মূল বৈশিষ্ট্যসমূহ",
                "লিখিত সংবিধান: এটি একটি সুস্পষ্ট ও লিখিত দলিল (বাংলা ও ইংরেজি উভয় ভাষায় প্রণীত)।\n"
                "দুষ্পরিবর্তনীয়তা: সংবিধান সংশোধন করতে হলে জাতীয় সংসদের মোট সদস্যদের দুই-তৃতীয়াংশ ভোটের প্রয়োজন হয় (অনুচ্ছেদ ১৪২)।\n"
                "রাষ্ট্র পরিচালনার ৪টি মূলনীতি: জাতীয়তাবাদ, সমাজতন্ত্র, গণতন্ত্র এবং ধর্মনিরপেক্ষতা (অনুচ্ছেদ ৮)।\n"
                "এককেন্দ্রিক ও সংসদীয় সরকার ব্যবস্থা: এক কক্ষবিশিষ্ট জাতীয় সংসদ এবং প্রধানমন্ত্রীর নেতৃত্বে মন্ত্রিপরিষদ শাসিত সরকার।\n"
                "মৌলিক অধিকারের নিশ্চয়তা: সংবিধানের তৃতীয় ভাগে (অনুচ্ছেদ ২৬–৪৭ক) নাগরিকদের মৌলিক অধিকার সংরক্ষিত।",
                7,
            ),
            ("heading", "", "এক নজরে বাংলাদেশের সংবিধান", 8),
            (
                "table",
                "গুরুত্বপূর্ণ পরিসংখ্যান ও কাঠামো",
                "বিষয় | মূল তথ্য\n"
                "গৃহীত হওয়ার তারিখ | ৪ নভেম্বর ১৯৭২ (জাতীয় সংবিধান দিবস)\n"
                "কার্যকর হওয়ার তারিখ | ১৬ ডিসেম্বর ১৯৭২\n"
                "প্রণয়ন কমিটির সভাপতি | ড. কামাল হোসেন (সদস্য: ৩৪ জন)\n"
                "মূল কাঠামো | ১টি প্রস্তাবনা, ১১টি ভাগ, ১৫৩টি অনুচ্ছেদ, ৭টি তফসিল\n"
                "ভাষা ও বৈশিষ্ট্য | বাংলা ও ইংরেজি; লিখিত ও দুষ্পরিবর্তনীয়\n"
                "সংশোধনের পদ্ধতি | অনুচ্ছেদ ১৪২ (সংসদের দুই-তৃতীয়াংশ ভোটে)\n"
                "মৌলিক অধিকার | তৃতীয় ভাগ (অনুচ্ছেদ ২৬ থেকে ৪৭ক)\n"
                "রাষ্ট্র পরিচালনার মূলনীতি | দ্বিতীয় ভাগ (অনুচ্ছেদ ৮ থেকে ২৫)",
                9,
            ),
            ("heading", "", "বিসিএস পরীক্ষায় বারবার আসা অনুচ্ছেদসমূহ", 10),
            (
                "table",
                "হাই-ইয়েল্ড অনুচ্ছেদ তালিকা",
                "অনুচ্ছেদ | বিষয়বস্তু | পরীক্ষার গুরুত্ব\n"
                "অনুচ্ছেদ ৭ | জনগণই সকল ক্ষমতার মালিক ও সংবিধান সর্বোচ্চ আইন | প্রিলি ও লিখিত\n"
                "অনুচ্ছেদ ২৭ | আইনের দৃষ্টিতে সকলের সমতা | অতি গুরুত্বপূর্ণ\n"
                "অনুচ্ছেদ ৩৯ | চিন্তা ও বিবেকের স্বাধীনতা এবং বাক-স্বাধীনতা | অতি গুরুত্বপূর্ণ\n"
                "অনুচ্ছেদ ৭০ | দলত্যাগ বা ফ্লোর ক্রসিং নিষিদ্ধ | অতি গুরুত্বপূর্ণ\n"
                "অনুচ্ছেদ ১১৮ | নির্বাচন কমিশন প্রতিষ্ঠা | অতি গুরুত্বপূর্ণ\n"
                "অনুচ্ছেদ ১৩৭ | বাংলাদেশ সরকারি কর্ম কমিশন (PSC) প্রতিষ্ঠা | অতি গুরুত্বপূর্ণ",
                11,
            ),
            (
                "note",
                "বিশেষ পরীক্ষার টিপস",
                "বিসিএস প্রিলিমিনারিতে 'গৃহীত' (৪ নভেম্বর) ও 'কার্যকর' (১৬ ডিসেম্বর) তারিখের মধ্যে প্রায়ই বিভ্রান্তি তৈরি করা হয়। সহজ কৌশল: 'গ' দিয়ে গৃহীত আগে (নভেম্বর), 'ক' দিয়ে কার্যকর পরে (ডিসেম্বর বিজয় দিবসে)।",
                12,
            ),
        ]
        self._ensure_lesson_blocks(demo_lesson, constitution_blocks, force_if_minimal=False)

        # 2. Second lesson under same topic (makes sidebar + Prev/Next rich!)
        rights_lesson, _ = Lesson.objects.get_or_create(
            slug="fundamental-rights-of-bangladesh",
            defaults={
                "subject": bd,
                "section": sec_const,
                "topic": topic_const,
                "subtopic": subtopic_const,
                "title": "মৌলিক অধিকার ও রাষ্ট্র পরিচালনার মূলনীতি (অনুচ্ছেদ ৮–৪৭ক)",
                "summary": "সংবিধানের দ্বিতীয় ভাগের মূলনীতি এবং তৃতীয় ভাগের মৌলিক অধিকারের মধ্যকার পার্থক্য ও বিসিএস পরীক্ষার গুরুত্বপূর্ণ অনুচ্ছেদসমূহ।",
                "read_time": "৫ মিনিট",
                "youtube_url": DEFAULT_YOUTUBE_URL,
                "is_featured": True,
                "order": 2,
                "important_notes": [
                    "মূলনীতিসমূহ আদালতের মাধ্যমে বলবৎযোগ্য নয় (অনুচ্ছেদ ৮(২))।",
                    "মৌলিক অধিকারসমূহ আদালতে বলবৎযোগ্য (অনুচ্ছেদ ৪৪ ও ১০২)।",
                    "অনুচ্ছেদ ২৬: মৌলিক অধিকারের সাথে অসামঞ্জস্য আইন বাতিল বলে গণ্য হবে।",
                ],
                "seo_title": "মৌলিক অধিকার ও মূলনীতি | BCS1Minutes",
                "seo_description": "বাংলাদেশের সংবিধানের মৌলিক অধিকার ও রাষ্ট্র পরিচালনার মূলনীতির সহজ বিশ্লেষণ।",
            },
        )
        if not rights_lesson.youtube_url:
            rights_lesson.youtube_url = DEFAULT_YOUTUBE_URL
            rights_lesson.save(update_fields=["youtube_url"])
        self._ensure_lesson_blocks(
            rights_lesson,
            [
                ("heading", "", "মূলনীতি বনাম মৌলিক অধিকার", 0),
                (
                    "definition",
                    "মূল পার্থক্য",
                    "রাষ্ট্র পরিচালনার মূলনীতি (দ্বিতীয় ভাগ, অনুচ্ছেদ ৮–২৫) রাষ্ট্রের আদর্শ ও নীতি নির্ধারণ করে কিন্তু আদালতে বলবৎযোগ্য নয়। অপরদিকে মৌলিক অধিকার (তৃতীয় ভাগ, অনুচ্ছেদ ২৬–৪৭ক) নাগরিকের অলঙ্ঘনীয় অধিকার এবং এটি হাইকোর্ট বিভাগের মাধ্যমে বলবৎযোগ্য।",
                    1,
                ),
                (
                    "table",
                    "তুলনামূলক ছক",
                    "বৈশিষ্ট্য | রাষ্ট্র পরিচালনার মূলনীতি | মৌলিক অধিকার\n"
                    "অবস্থান | দ্বিতীয় ভাগ (৮–২৫) | তৃতীয় ভাগ (২৬–৪৭ক)\n"
                    "বলবৎযোগ্যতা | আদালতে বলবৎযোগ্য নয় | আদালতে বলবৎযোগ্য (অনুচ্ছেদ ৪৪)\n"
                    "উদ্দেশ্য | কল্যাণমূলক রাষ্ট্র গঠন | নাগরিকের স্বাধীনতা সুরক্ষা",
                    2,
                ),
                ("heading", "", "জরুরি সময়ে মৌলিক অধিকার স্থগিত", 3),
                (
                    "paragraph",
                    "",
                    "সংবিধানের ১৪১(ক) অনুচ্ছেদ অনুযায়ী রাষ্ট্রপতি জরুরি অবস্থা ঘোষণা করতে পারেন। জরুরি অবস্থা চলাকালে ১৪১(খ) ও ১৪১(গ) অনুচ্ছেদের আওতায় কিছু নির্দিষ্ট মৌলিক অধিকার (যেমন: চলাফেরা, সমাবেশ, বাক-স্বাধীনতা) সাময়িকভাবে স্থগিত করা যেতে পারে।",
                    4,
                ),
            ],
        )

        # 3. Second section/topic under বাংলাদেশ বিষয়াবলি
        sec_liberation, _ = Section.objects.get_or_create(
            subject=bd,
            slug="liberation-war-and-history",
            defaults={
                "title": "মুক্তিযুদ্ধ ও বাংলাদেশের ইতিহাস",
                "description": "ভাষা আন্দোলন থেকে ১৯৭১ সালের মহান মুক্তিযুদ্ধ ও স্বাধীন বাংলাদেশের অভ্যুদয়।",
                "order": 2,
            },
        )
        topic_1971, _ = Topic.objects.get_or_create(
            section=sec_liberation,
            slug="liberation-war-1971",
            defaults={
                "title": "মহান মুক্তিযুদ্ধ ১৯৭১",
                "description": "মুজিবনগর সরকার, সেক্টর বিভাজন ও ঐতিহাসিক ঘটনাবলি।",
                "order": 1,
            },
        )
        war_lesson, _ = Lesson.objects.get_or_create(
            slug="liberation-war-1971-overview",
            defaults={
                "subject": bd,
                "section": sec_liberation,
                "topic": topic_1971,
                "title": "মুক্তিযুদ্ধের ১১টি সেক্টর ও মুজিবনগর সরকার – দ্রুত রিভিশন",
                "summary": "১৯৭১ সালের মুজিবনগর সরকার গঠন, শপথ গ্রহণ এবং মুক্তিযুদ্ধের গুরুত্বপূর্ণ সেক্টর ও খেতাবসমূহ।",
                "read_time": "৫ মিনিট",
                "youtube_url": DEFAULT_YOUTUBE_URL,
                "is_featured": False,
                "order": 3,
                "important_notes": [
                    "মুজিবনগর সরকার গঠিত হয়: ১০ এপ্রিল ১৯৭১; শপথ গ্রহণ: ১৭ এপ্রিল ১৯৭১ (বৈদ্যনাথতলা, মেহেরপুর)।",
                    "মোট সেক্টর: ১১টি এবং ব্রিগেড ফোর্স: ৩টি (K, S, Z ফোর্স)।",
                    "মোট খেতাবপ্রাপ্ত মুক্তিযোদ্ধা: ৬৭৬ জন (বীরশ্রেষ্ঠ: ৭ জন)।",
                ],
                "seo_title": "মুক্তিযুদ্ধের সেক্টর ও মুজিবনগর সরকার | BCS1Minutes",
                "seo_description": "১৯৭১ সালের মুক্তিযুদ্ধের গুরুত্বপূর্ণ তথ্য ও দ্রুত রিভিশন নোট।",
            },
        )
        if not war_lesson.youtube_url:
            war_lesson.youtube_url = DEFAULT_YOUTUBE_URL
            war_lesson.save(update_fields=["youtube_url"])
        self._ensure_lesson_blocks(
            war_lesson,
            [
                ("heading", "", "মুজিবনগর সরকার পরিচিতি", 0),
                (
                    "paragraph",
                    "",
                    "১৯৭১ সালের ১০ এপ্রিল বাংলাদেশের প্রথম অস্থায়ী সরকার (মুজিবনগর সরকার) গঠিত হয় এবং ১৭ এপ্রিল মেহেরপুর জেলার বৈদ্যনাথতলায় (বর্তমান মুজিবনগর) আনুষ্ঠানিকভাবে শপথ গ্রহণ করে।",
                    1,
                ),
                (
                    "table",
                    "মুজিবনগর সরকারের শীর্ষ নেতৃত্ব",
                    "পদবি | ব্যক্তিত্ব\n"
                    "রাষ্ট্রপতি | বঙ্গবন্ধু শেখ মুজিবুর রহমান\n"
                    "উপ-রাষ্ট্রপতি (অস্থায়ী রাষ্ট্রপতি) | সৈয়দ নজরুল ইসলাম\n"
                    "প্রধানমন্ত্রী | তাজউদ্দীন আহমদ\n"
                    "প্রধান সেনাপতি | কর্নেল এম. এ. জি. ওসমানী",
                    2,
                ),
            ],
        )

        # Sample MCQs
        mcq_samples = [
            (
                bd, topic_const, demo_lesson,
                "বাংলাদেশের সংবিধান কবে কার্যকর হয়?",
                "৪ নভেম্বর ১৯৭২", "১৬ ডিসেম্বর ১৯৭২", "২৬ মার্চ ১৯৭২", "১০ জানুয়ারি ১৯৭২",
                "B",
                "সংবিধান গৃহীত হয় ৪ নভেম্বর ১৯৭২ এবং কার্যকর হয় প্রথম বিজয় দিবস ১৬ ডিসেম্বর ১৯৭২ তারিখে।",
                "৪ নভেম্বর ছিল গৃহীত হওয়ার দিন; ২৬ মার্চ স্বাধীনতা দিবস; ১০ জানুয়ারি স্বদেশ প্রত্যাবর্তন দিবস।",
                "easy", "35th BCS",
            ),
            (
                bd, topic_const, demo_lesson,
                "বাংলাদেশের সংবিধানের কত নম্বর অনুচ্ছেদে নির্বাচন কমিশন প্রতিষ্ঠার কথা বলা হয়েছে?",
                "অনুচ্ছেদ ১১৫", "অনুচ্ছেদ ১১৮", "অনুচ্ছেদ ১২৩", "অনুচ্ছেদ ১৩৭",
                "B",
                "সংবিধানের ১১৮ নম্বর অনুচ্ছেদে প্রধান নির্বাচন কমিশনার ও অন্যান্য নির্বাচন কমিশনারদের নিয়ে নির্বাচন কমিশন গঠনের বিধান আছে।",
                "১১৫তে কর্মচারী নিয়োগ, ১২৩তে নির্বাচন অনুষ্ঠানের সময়, ১৩৭তে সরকারি কর্ম কমিশন (PSC) বর্ণিত।",
                "medium", "41st BCS",
            ),
            (
                bd, topic_const, demo_lesson,
                "খসড়া সংবিধান প্রণয়ন কমিটির মোট সদস্য সংখ্যা কত ছিল?",
                "৩০ জন", "৩৪ জন", "৩৬ জন", "৪০ জন",
                "B",
                "ড. কামাল হোসেনের নেতৃত্বে ৩৪ সদস্যের খসড়া সংবিধান প্রণয়ন কমিটি গঠিত হয়েছিল।",
                "একমাত্র নারী সদস্য ছিলেন বেগম রাজিয়া বানু এবং একমাত্র বিরোধী দলীয় সদস্য ছিলেন সুরঞ্জিত সেনগুপ্ত।",
                "easy", "38th BCS",
            ),
        ]
        created_mcqs = []
        for sub, top, les, q, a, b, c, d, ans, exp, wrong, diff, yr in mcq_samples:
            obj, _ = MCQQuestion.objects.get_or_create(
                question_text=q,
                defaults={
                    "subject": sub, "topic": top, "lesson": les,
                    "option_a": a, "option_b": b, "option_c": c, "option_d": d,
                    "correct_option": ans, "explanation": exp, "wrong_options_note": wrong,
                    "difficulty": diff, "bcs_year": yr,
                },
            )
            created_mcqs.append(obj)

        # Sample Model Test
        mt, _ = ModelTest.objects.get_or_create(
            slug="bangladesh-constitution-mini-test",
            defaults={
                "title": "সংবিধান স্পেশাল মিনি মডেল টেস্ট",
                "test_type": ModelTest.TestType.SUBJECT,
                "subject": bd,
                "description": "বাংলাদেশের সংবিধানের ওপর নেগেটিভ মার্কিংসহ দ্রুত মডেল টেস্ট।",
                "duration_minutes": 10,
                "marks_per_question": 1.0,
                "negative_mark": 0.5,
            },
        )
        if mt.questions.count() == 0:
            mt.questions.set(created_mcqs)
        else:
            mt.questions.add(*created_mcqs)

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded BCS1Minutes safely! Default YouTube URL set on constitution lesson: {demo_lesson.youtube_url}"
            )
        )
