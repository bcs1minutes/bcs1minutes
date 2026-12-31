export interface PublicStats {
  total_subjects: number;
  total_lessons: number;
  total_mcqs: number;
  total_students: number;
  total_model_tests: number;
}

export interface Subject {
  id: number;
  name: string;
  slug: string;
  icon: string;
  marks: string;
  description: string;
  lessons_count: number;
  topics_count: number;
  completed_count: number;
}

export interface LessonBlock {
  id: number;
  block_type: "heading" | "paragraph" | "definition" | "example" | "table" | "note" | "list" | "code" | "image";
  title: string;
  content: string;
  order: number;
}

export interface LessonSummary {
  id: number;
  title: string;
  slug: string;
  summary: string;
  read_time: string;
  subject: number;
  subject_name: string;
  subject_slug: string;
  topic: number | null;
  topic_title: string;
  is_featured: boolean;
  is_published?: boolean;
  order?: number;
  updated_at: string;
}

export interface LessonDetail extends LessonSummary {
  subject_icon?: string;
  section_title?: string;
  subtopic_title?: string;
  seo_title?: string;
  seo_description?: string;
  youtube_url: string;
  important_notes: string[];
  blocks: LessonBlock[];
  previous_lesson: { slug: string; title: string } | null;
  next_lesson: { slug: string; title: string } | null;
  is_completed: boolean;
  is_bookmarked: boolean;
}

export interface SubtopicItem {
  id: number;
  topic: number;
  title: string;
  slug: string;
  order: number;
  is_published: boolean;
  lessons: LessonSummary[];
}

export interface TopicItem {
  id: number;
  section: number;
  title: string;
  slug: string;
  description: string;
  order: number;
  is_published: boolean;
  subtopics: SubtopicItem[];
  lessons: LessonSummary[];
}

export interface SectionItem {
  id: number;
  subject: number;
  title: string;
  slug: string;
  description: string;
  order: number;
  is_published: boolean;
  topics: TopicItem[];
}

export interface SubjectDetail extends Subject {
  sections: SectionItem[];
  lessons: LessonSummary[];
}

export interface GlobalSearchResult {
  subjects: { slug: string; name: string; icon: string }[];
  topics: { id: number; title: string; subject_slug: string }[];
  lessons: { slug: string; title: string; subject_name: string }[];
  mcqs: { id: number; question_text: string; subject: number }[];
}

export interface MCQOption {
  key: "A" | "B" | "C" | "D";
  text: string;
}

export interface MCQPublic {
  id: number;
  subject: number;
  subject_name: string;
  question_text: string;
  options: MCQOption[];
  difficulty: "easy" | "medium" | "hard";
  bcs_year: string;
  is_bookmarked: boolean;
}

export interface ModelTest {
  id: number;
  title: string;
  slug: string;
  test_type: string;
  subject_name: string;
  description: string;
  duration_minutes: number;
  marks_per_question: number;
  negative_mark: number;
  question_count: number;
  total_marks: number;
}
