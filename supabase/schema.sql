-- قاعدة بيانات نظام رصد استطلاع آراء أولياء الأمور (Supabase / PostgreSQL)
-- قم بتشغيل هذا الملف في SQL Editor داخل لوحة تحكم Supabase

-- 1. جدول الفصول والمراحل
CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,           -- مثال: 1/أ
  grade_level TEXT NOT NULL,    -- مثال: الصف الأول الابتدائي
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. جدول المواد الدراسية
CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,    -- مثال: اللغة العربية
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. جدول المدرسين
CREATE TABLE IF NOT EXISTS teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. جدول ربط المدرس بالمادة والفصل
CREATE TABLE IF NOT EXISTS class_teacher_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  UNIQUE(class_id, teacher_id, subject_id)
);

-- 5. جدول الطلاب
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  parent_phone TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. جدول استطلاعات الرأي والتقييمات
CREATE TABLE IF NOT EXISTS surveys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  term SMALLINT NOT NULL CHECK (term IN (1, 2)), -- 1 = التيرم الأول، 2 = التيرم الثاني
  rating TEXT NOT NULL CHECK (rating IN ('excellent', 'good', 'acceptable', 'weak')),
  comment TEXT DEFAULT '',
  contacted_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(student_id, teacher_id, subject_id, term)
);

-- فهارس لتحسين سرعة التقارير
CREATE INDEX IF NOT EXISTS idx_surveys_term ON surveys(term);
CREATE INDEX IF NOT EXISTS idx_surveys_class ON surveys(class_id, term);
CREATE INDEX IF NOT EXISTS idx_surveys_teacher ON surveys(teacher_id, term);
CREATE INDEX IF NOT EXISTS idx_students_class ON students(class_id);
