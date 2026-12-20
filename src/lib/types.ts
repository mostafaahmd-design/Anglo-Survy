export type Term = 1 | 2;

export type Rating = "excellent" | "good" | "acceptable" | "weak";

export const RATING_LABELS: Record<Rating, string> = {
  excellent: "ممتاز",
  good: "جيد",
  acceptable: "مقبول",
  weak: "ضعيف",
};

export const RATING_COLORS: Record<
  Rating,
  { bg: string; text: string; border: string; badge: string }
> = {
  excellent: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-300",
    badge: "bg-emerald-100 text-emerald-800",
  },
  good: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-300",
    badge: "bg-blue-100 text-blue-800",
  },
  acceptable: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-300",
    badge: "bg-amber-100 text-amber-800",
  },
  weak: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-300",
    badge: "bg-rose-100 text-rose-800",
  },
};

export type SchoolStage = "رياض أطفال" | "ابتدائي" | "إعدادي" | "ثانوي";

export const SCHOOL_STAGES: SchoolStage[] = [
  "رياض أطفال",
  "ابتدائي",
  "إعدادي",
  "ثانوي",
];

export interface SchoolClass {
  id: string;
  name: string;
  grade_level: string;
  stage: SchoolStage;
}

export interface Subject {
  id: string;
  name: string;
  stage?: SchoolStage;
}

export interface Teacher {
  id: string;
  name: string;
}

export interface ClassTeacherSubject {
  id: string;
  class_id: string;
  teacher_id: string;
  subject_id: string;
}

export interface Student {
  id: string;
  name: string;
  class_id: string;
  parent_phone?: string;
}

export interface Survey {
  id: string;
  student_id: string;
  teacher_id: string;
  subject_id: string;
  class_id: string;
  term: Term;
  rating: Rating;
  comment: string;
  contacted_at: string;
}

export interface AppDatabase {
  classes: SchoolClass[];
  subjects: Subject[];
  teachers: Teacher[];
  assignments: ClassTeacherSubject[];
  students: Student[];
  surveys: Survey[];
}
