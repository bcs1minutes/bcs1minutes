# BCS1Minutes Database Schema

## Accounts
- `accounts_user`: `id`, `email` (unique login), `username`, `full_name`, `role` (`student`|`admin`), `target_bcs`, `bio`, `created_at`

## Hierarchical Learning
```
Subject (slug, name, icon, marks, order, is_published)
  └── Section (subject_id, title, slug, order)
        └── Topic (section_id, title, slug, order)
              └── Subtopic (topic_id, title, slug, order)
                    └── Lesson (subject_id, section_id, topic_id, subtopic_id, title, slug, summary, youtube_url, important_notes JSON)
                          └── LessonContentBlock (lesson_id, block_type, title, content, order)
```
- `learning_lessonprogress`: `(user_id, lesson_id)` unique, `is_completed`, `viewed_at`
- `learning_lessonbookmark`: `(user_id, lesson_id)` unique, `created_at`

## Practice & Model Tests
- `practice_mcqquestion`: `subject_id`, `topic_id`, `lesson_id`, `question_text`, `option_a..d`, `correct_option`, `explanation`, `wrong_options_note`, `difficulty`, `bcs_year`
- `practice_mcqbookmark`: `(user_id, question_id)` unique
- `practice_practiceattempt`: `user_id` (nullable), `question_id`, `selected_option`, `is_correct`
- `practice_modeltest`: `title`, `slug`, `test_type`, `subject_id`, `duration_minutes`, `marks_per_question`, `negative_mark`, M2M `questions`
- `practice_modeltestattempt`: `user_id`, `model_test_id`, `answers` JSON, `marked_for_review` JSON, `is_submitted`, `correct_count`, `wrong_count`, `skipped_count`, `score`

## Core
- `core_sitesetting`: `site_name`, `tagline`, `adsense_enabled`, `adsense_client_id`, `ad_*_code`
