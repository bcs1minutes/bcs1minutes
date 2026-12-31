# BCS1Minutes REST API Documentation

Base URL: `/api/v1/`

## Auth (`/api/v1/auth/`)
- `POST register/` — Register student account
- `POST login/` — Obtain JWT `access` & `refresh` tokens
- `POST refresh/` — Refresh access token
- `GET/PATCH me/` — Authenticated user profile
- `GET dashboard/` — Student learning progress, MCQ accuracy & recent model tests
- `GET admin/students/` — Admin-only student list

## Learning (`/api/v1/learning/`)
- `GET subjects/` & `GET subjects/{slug}/` — Dynamic hierarchical subjects
- `GET/POST/PATCH/DELETE sections/`, `topics/`, `subtopics/` (admin write)
- `GET lessons/` & `GET lessons/{slug}/` — Lesson detail with `blocks`, `previous_lesson`, `next_lesson`
- `POST lessons/{slug}/toggle_complete/` — Mark lesson completed (auth)
- `POST lessons/{slug}/toggle_bookmark/` — Bookmark lesson (auth)

## Practice & Model Tests (`/api/v1/practice/`)
- `GET mcqs/` — Public MCQ list (**never exposes `correct_option` or `explanation`**)
- `POST mcqs/{id}/check_answer/` — Secure server-side answer verification & explanation
- `POST mcqs/{id}/toggle_bookmark/` — Bookmark MCQ (auth)
- `GET model-tests/` — List published model tests
- `POST model-tests/{id}/start/` — Start or resume unsubmitted attempt (auth)
- `POST model-tests/{id}/save_progress/` — Auto-save answers & review flags (auth)
- `POST model-tests/{id}/submit/` — Submit test, compute negative marking score, return review (auth)

## Core (`/api/v1/core/`)
- `GET stats/` — Live homepage counts from DB
- `GET search/?q=...` — Global Bengali & English search
- `GET/PUT settings/` — Site metadata & AdSense configuration (admin write)
