"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Database,
  FileText,
  GraduationCap,
  MessageSquare,
  Moon,
  Printer,
  RotateCcw,
  Search,
  Sun,
  Trash2,
  Users,
} from "lucide-react";
import {
  AppDatabase,
  RATING_COLORS,
  RATING_LABELS,
  Rating,
  SCHOOL_STAGES,
  SchoolStage,
  Survey,
  Term,
} from "@/lib/types";
import { DEMO_DATA, EMPTY_DATA } from "@/lib/mock-data";
import { REAL_TEACHERS } from "@/lib/real-teachers";
import { REAL_SUBJECTS } from "@/lib/real-subjects";

const STORAGE_KEY = "school_survey_db_v1";

type TabId =
  | "dashboard"
  | "entry"
  | "class-report"
  | "teacher-report"
  | "assignments"
  | "settings";

export default function HomePage() {
  const [db, setDb] = useState<AppDatabase>(DEMO_DATA);
  const [loaded, setLoaded] = useState(false);
  const [term, setTerm] = useState<Term>(1);
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("school_survey_dark");
    if (saved === "1") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("school_survey_dark", "1");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("school_survey_dark", "0");
    }
  };

  // حالات شاشة رصد الاستطلاع
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [saveMessage, setSaveMessage] = useState<string>("");

  // حالات التقارير
  const [reportStage, setReportStage] = useState<SchoolStage>("ابتدائي");
  const [reportClassId, setReportClassId] = useState<string>("");
  const [reportTeacherId, setReportTeacherId] = useState<string>("");
  const [teacherSearch, setTeacherSearch] = useState<string>("");

  // حالات تسكين المدرسين
  const [assignTeacherSearch, setAssignTeacherSearch] = useState<string>("");
  const [assignTeacherId, setAssignTeacherId] = useState<string>("");
  const [assignSubjectId, setAssignSubjectId] = useState<string>("");
  const [assignClassId, setAssignClassId] = useState<string>("");
  const [newSubjectName, setNewSubjectName] = useState<string>("");
  const [newSubjectStage, setNewSubjectStage] = useState<SchoolStage>("ابتدائي");

  // تحميل البيانات من localStorage عند الفتح
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppDatabase;
        setDb(parsed);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_DATA));
      }
    } catch {
      // تجاهل أخطاء القراءة
    }
    setLoaded(true);
  }, []);

  // حفظ أي تعديل في localStorage
  const updateDb = (next: AppDatabase) => {
    setDb(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // تجاهل أخطاء الحفظ
    }
  };

  // تهيئة الاختيارات الافتراضية
  useEffect(() => {
    if (db.classes.length > 0 && !selectedClassId) {
      setSelectedClassId(db.classes[0].id);
    }
    if (db.classes.length > 0 && !reportClassId) {
      setReportClassId(db.classes[0].id);
    }
    if (db.teachers.length > 0 && !reportTeacherId) {
      setReportTeacherId(db.teachers[0].id);
    }
  }, [db.classes, db.teachers, selectedClassId, reportClassId, reportTeacherId]);

  // استطلاعات التيرم الحالي فقط
  const termSurveys = useMemo(
    () => db.surveys.filter((s) => s.term === term),
    [db.surveys, term]
  );

  // إحصائيات عامة للتيرم الحالي
  const stats = useMemo(() => {
    const counts: Record<Rating, number> = {
      excellent: 0,
      good: 0,
      acceptable: 0,
      weak: 0,
    };
    termSurveys.forEach((s) => {
      counts[s.rating]++;
    });
    const total = termSurveys.length;
    return { counts, total };
  }, [termSurveys]);

  // طلاب الفصل المختار في شاشة الرصد
  const classStudents = useMemo(
    () => db.students.filter((s) => s.class_id === selectedClassId),
    [db.students, selectedClassId]
  );

  useEffect(() => {
    if (classStudents.length > 0) {
      if (!classStudents.some((s) => s.id === selectedStudentId)) {
        setSelectedStudentId(classStudents[0].id);
      }
    } else {
      setSelectedStudentId("");
    }
  }, [classStudents, selectedStudentId]);

  // مدرسين ومواد الفصل المختار
  const classAssignments = useMemo(
    () => db.assignments.filter((a) => a.class_id === selectedClassId),
    [db.assignments, selectedClassId]
  );

  // حفظ أو تحديث تقييم طالب لمدرس في مادة بالتيرم الحالي
  const handleSaveSurvey = (
    teacherId: string,
    subjectId: string,
    rating: Rating,
    comment: string
  ) => {
    if (!selectedStudentId || !selectedClassId) return;

    const existingIndex = db.surveys.findIndex(
      (s) =>
        s.student_id === selectedStudentId &&
        s.teacher_id === teacherId &&
        s.subject_id === subjectId &&
        s.term === term
    );

    const newSurvey: Survey = {
      id:
        existingIndex >= 0
          ? db.surveys[existingIndex].id
          : `sv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      student_id: selectedStudentId,
      teacher_id: teacherId,
      subject_id: subjectId,
      class_id: selectedClassId,
      term,
      rating,
      comment,
      contacted_at: new Date().toISOString(),
    };

    const nextSurveys = [...db.surveys];
    if (existingIndex >= 0) {
      nextSurveys[existingIndex] = newSurvey;
    } else {
      nextSurveys.push(newSurvey);
    }

    updateDb({ ...db, surveys: nextSurveys });
    setSaveMessage("تم حفظ التقييم بنجاح");
    setTimeout(() => setSaveMessage(""), 2000);
  };

  // تصفير جميع البيانات
  const handleResetAllData = () => {
    if (
      window.confirm(
        "هل أنت متأكد من تصفير جميع البيانات (الطلاب، الفصول، المدرسين، والتقييمات)؟ لا يمكن التراجع عن هذه الخطوة."
      )
    ) {
      updateDb(EMPTY_DATA);
      setSelectedClassId("");
      setSelectedStudentId("");
      setReportClassId("");
      setReportTeacherId("");
      alert("تم تصفير جميع البيانات بنجاح.");
    }
  };

  // تصفير التقييمات فقط مع الإبقاء على الطلاب والمدرسين
  const handleResetSurveysOnly = () => {
    if (
      window.confirm(
        "هل تريد مسح جميع التقييمات والاستطلاعات فقط مع الإبقاء على أسماء الطلاب والمدرسين والفصول؟"
      )
    ) {
      updateDb({ ...db, surveys: [] });
      alert("تم مسح جميع التقييمات بنجاح.");
    }
  };

  // استعادة البيانات التجريبية
  const handleRestoreDemo = () => {
    updateDb(DEMO_DATA);
    setSelectedClassId(DEMO_DATA.classes[0]?.id || "");
    setReportClassId(DEMO_DATA.classes[0]?.id || "");
    setReportTeacherId(DEMO_DATA.teachers[0]?.id || "");
    alert("تمت استعادة البيانات التجريبية بنجاح.");
  };

  // استيراد الطلاب والفصول من ملف CSV
  const handleImportStudentsCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || "");
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        alert("الملف فارغ أو غير صالح.");
        return;
      }
      const headers = lines[0].split(",").map((h) => h.trim());
      const idxId = headers.indexOf("student_id");
      const idxName = headers.indexOf("name_ar");
      const idxClass = headers.indexOf("class_id");
      const idxPhone1 = headers.indexOf("guardian_primary_phone");
      const idxPhone2 = headers.indexOf("guardian_alt_phone");

      if (idxName === -1 || idxClass === -1) {
        alert("تأكد من وجود الأعمدة name_ar و class_id في الملف.");
        return;
      }

      const getStageAndGrade = (cid: string): { stage: SchoolStage; grade: string } => {
        if (cid.startsWith("PK-")) return { stage: "رياض أطفال", grade: "Pre-K" };
        if (cid.startsWith("FS1-")) return { stage: "رياض أطفال", grade: "FS1 (KG1)" };
        if (cid.startsWith("FS2-")) return { stage: "رياض أطفال", grade: "FS2 (KG2)" };
        const num = parseInt(cid.split("-")[0].slice(1), 10) || 1;
        if (num <= 6) return { stage: "ابتدائي", grade: `Grade ${num}` };
        if (num <= 9) return { stage: "إعدادي", grade: `Grade ${num}` };
        return { stage: "ثانوي", grade: `Grade ${num}` };
      };

      const classMap = new Map<string, { id: string; name: string; grade_level: string; stage: SchoolStage }>();
      const importedStudents: AppDatabase["students"] = [];

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",");
        const cid = (cols[idxClass] || "").trim();
        const name = (cols[idxName] || "").trim();
        if (!cid || !name) continue;

        if (!classMap.has(cid)) {
          const { stage, grade } = getStageAndGrade(cid);
          classMap.set(cid, { id: cid, name: cid, grade_level: grade, stage });
        }

        const sid = (idxId >= 0 ? cols[idxId] : "")?.trim() || `st_${i}`;
        const phone =
          (idxPhone1 >= 0 ? cols[idxPhone1] : "")?.trim() ||
          (idxPhone2 >= 0 ? cols[idxPhone2] : "")?.trim() ||
          "";

        importedStudents.push({
          id: sid,
          name,
          class_id: cid,
          parent_phone: phone,
        });
      }

      const importedClasses = Array.from(classMap.values()).sort((a, b) =>
        a.id.localeCompare(b.id, "en", { numeric: true })
      );

      updateDb({
        ...db,
        classes: importedClasses,
        students: importedStudents,
      });

      if (importedClasses.length > 0) {
        setSelectedClassId(importedClasses[0].id);
        setReportStage(importedClasses[0].stage);
        setReportClassId(importedClasses[0].id);
      }

      alert(
        `تم استيراد ${importedClasses.length} فصل و ${importedStudents.length} طالب بنجاح!`
      );
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = "";
  };

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        جاري التحميل...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* الشريط العلوي */}
      <header className="no-print sticky top-0 z-20 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Anglo American Schools"
              className="h-12 w-12 rounded-xl object-contain bg-white p-0.5 border border-slate-200"
            />
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                المدرسة الانجليزية الأمريكية — Anglo American Schools
              </h1>
              <p className="text-xs text-slate-500">
                نظام استطلاع آراء أولياء الأمور في المدرسين
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* زر الوضع الليلي */}
            <button
              onClick={toggleDarkMode}
              title={darkMode ? "الوضع النهاري" : "الوضع الليلي"}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
            >
              {darkMode ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" />
                  <span>نهاري</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-indigo-600" />
                  <span>ليلي</span>
                </>
              )}
            </button>

            {/* مبدل التيرم الأول / التيرم الثاني */}
            <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => setTerm(1)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                term === 1
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              الفصل الدراسي الأول
            </button>
            <button
              onClick={() => setTerm(2)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                term === 2
                  ? "bg-rose-600 text-white shadow-sm"
                  : "text-rose-600 hover:bg-rose-50"
              }`}
            >
              الفصل الدراسي الثاني
            </button>
            </div>
          </div>
        </div>

        {/* شريط التنقل */}
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2">
          {[
            { id: "dashboard", label: "لوحة التحكم", icon: BarChart3 },
            { id: "entry", label: "رصد استطلاع جديد", icon: ClipboardList },
            { id: "class-report", label: "تقرير الفصل", icon: Users },
            { id: "teacher-report", label: "تقرير المدرس", icon: FileText },
            { id: "assignments", label: "تسكين المدرسين", icon: BookOpen },
            { id: "settings", label: "البيانات والتصفير", icon: Database },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabId)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="mx-auto max-w-7xl p-4 md:p-6">
        {/* 1. لوحة التحكم */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                ملخص{" "}
                {term === 1 ? "الفصل الدراسي الأول" : "الفصل الدراسي الثاني"}
              </h2>
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                إجمالي التقييمات المرصودة: {stats.total}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {(["excellent", "good", "acceptable", "weak"] as Rating[]).map(
                (r) => {
                  const count = stats.counts[r];
                  const pct =
                    stats.total > 0
                      ? Math.round((count / stats.total) * 100)
                      : 0;
                  return (
                    <div
                      key={r}
                      className={`rounded-2xl border p-4 ${RATING_COLORS[r].bg} ${RATING_COLORS[r].border}`}
                    >
                      <div className="text-sm font-semibold text-slate-600">
                        {RATING_LABELS[r]}
                      </div>
                      <div
                        className={`mt-2 text-3xl font-extrabold ${RATING_COLORS[r].text}`}
                      >
                        {count}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {pct}% من إجمالي التقييمات
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2 text-slate-500">
                  <BookOpen className="h-5 w-5 text-indigo-600" />
                  <span className="text-sm font-medium">عدد الفصول</span>
                </div>
                <div className="mt-2 text-2xl font-bold">{db.classes.length}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2 text-slate-500">
                  <Users className="h-5 w-5 text-indigo-600" />
                  <span className="text-sm font-medium">عدد الطلاب</span>
                </div>
                <div className="mt-2 text-2xl font-bold">{db.students.length}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2 text-slate-500">
                  <GraduationCap className="h-5 w-5 text-indigo-600" />
                  <span className="text-sm font-medium">عدد المدرسين</span>
                </div>
                <div className="mt-2 text-2xl font-bold">{db.teachers.length}</div>
              </div>
            </div>
          </div>
        )}

        {/* 2. شاشة رصد استطلاع جديد */}
        {activeTab === "entry" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900">
                رصد استطلاع رأي -{" "}
                {term === 1 ? "الفصل الدراسي الأول" : "الفصل الدراسي الثاني"}
              </h2>
              {saveMessage && (
                <span className="flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1.5 text-sm font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  {saveMessage}
                </span>
              )}
            </div>

            {db.classes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                لا توجد فصول مسجلة حالياً. يمكنك استعادة البيانات التجريبية من
                تبويب &quot;البيانات والتصفير&quot;.
              </div>
            ) : (
              <>
                <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      1. اختر الفصل
                    </label>
                    <select
                      value={selectedClassId}
                      onChange={(e) => setSelectedClassId(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      {db.classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.grade_level} - فصل {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      2. اختر الطالب
                    </label>
                    <select
                      value={selectedStudentId}
                      onChange={(e) => setSelectedStudentId(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      {classStudents.map((s) => {
                        const isDone = termSurveys.some(
                          (sv) =>
                            sv.student_id === s.id &&
                            sv.class_id === selectedClassId
                        );
                        return (
                          <option key={s.id} value={s.id}>
                            {isDone ? "✅" : "⏳"} {s.name}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {/* عداد تسجيل استطلاعات الفصل */}
                {selectedClassId && (() => {
                  const totalStudents = classStudents.length;
                  const completedStudents = classStudents.filter((st) =>
                    termSurveys.some(
                      (sv) =>
                        sv.student_id === st.id &&
                        sv.class_id === selectedClassId
                    )
                  ).length;
                  const remainingStudents = totalStudents - completedStudents;
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-sm">
                      <div className="font-bold text-indigo-900">
                        تم تسجيل{" "}
                        <span className="text-emerald-700">
                          {completedStudents}
                        </span>{" "}
                        استطلاع ولي أمر
                      </div>
                      <div className="font-bold text-rose-700">
                        متبقي {remainingStudents} استطلاعات لم يسجلوا
                        <span className="mr-2 text-xs font-normal text-slate-600">
                          (من إجمالي {totalStudents} طالب)
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {selectedStudentId && (
                  <div className="space-y-4">
                    <h3 className="text-base font-bold text-slate-800">
                      3. تقييم مدرسي الطالب:
                    </h3>
                    {classAssignments.map((assign) => {
                      const teacher = db.teachers.find(
                        (t) => t.id === assign.teacher_id
                      );
                      const subject = db.subjects.find(
                        (s) => s.id === assign.subject_id
                      );
                      const existing = termSurveys.find(
                        (sv) =>
                          sv.student_id === selectedStudentId &&
                          sv.teacher_id === assign.teacher_id &&
                          sv.subject_id === assign.subject_id
                      );

                      return (
                        <SurveyCard
                          key={assign.id}
                          teacherName={teacher?.name || "مدرس"}
                          subjectName={subject?.name || "مادة"}
                          initialRating={existing?.rating}
                          initialComment={existing?.comment || ""}
                          onSave={(rating, comment) =>
                            handleSaveSurvey(
                              assign.teacher_id,
                              assign.subject_id,
                              rating,
                              comment
                            )
                          }
                        />
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* 3. تقرير الفصل */}
        {activeTab === "class-report" && (
          <div className="space-y-6">
            <div className="no-print flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-slate-900">
                  تقرير الفصل
                </h2>
                <select
                  value={reportStage}
                  onChange={(e) => {
                    const nextStage = e.target.value as SchoolStage;
                    setReportStage(nextStage);
                    const firstInStage = db.classes.find(
                      (c) => c.stage === nextStage
                    );
                    setReportClassId(firstInStage?.id || "");
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                >
                  {SCHOOL_STAGES.map((st) => (
                    <option key={st} value={st}>
                      المرحلة: {st}
                    </option>
                  ))}
                </select>
                <select
                  value={reportClassId}
                  onChange={(e) => setReportClassId(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {db.classes
                    .filter((c) => c.stage === reportStage)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.grade_level} - فصل {c.name}
                      </option>
                    ))}
                </select>
              </div>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              >
                <Printer className="h-4 w-4" />
                طباعة التقرير
              </button>
            </div>

            {reportClassId && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
                  <h3 className="text-lg font-bold text-slate-900">
                    تقرير مدرسين فصل{" "}
                    {db.classes.find((c) => c.id === reportClassId)?.name} (
                    {term === 1
                      ? "الفصل الدراسي الأول"
                      : "الفصل الدراسي الثاني"}
                    )
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">المدرس</th>
                        <th className="px-4 py-3 font-semibold">المادة</th>
                        <th className="px-4 py-3 font-semibold text-emerald-700">
                          ممتاز
                        </th>
                        <th className="px-4 py-3 font-semibold text-blue-700">
                          جيد
                        </th>
                        <th className="px-4 py-3 font-semibold text-amber-700">
                          مقبول
                        </th>
                        <th className="px-4 py-3 font-semibold text-rose-700">
                          ضعيف
                        </th>
                        <th className="px-4 py-3 font-semibold">الإجمالي</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {db.assignments
                        .filter((a) => a.class_id === reportClassId)
                        .map((assign) => {
                          const teacher = db.teachers.find(
                            (t) => t.id === assign.teacher_id
                          );
                          const subject = db.subjects.find(
                            (s) => s.id === assign.subject_id
                          );
                          const list = termSurveys.filter(
                            (sv) =>
                              sv.class_id === reportClassId &&
                              sv.teacher_id === assign.teacher_id &&
                              sv.subject_id === assign.subject_id
                          );
                          const cExc = list.filter(
                            (x) => x.rating === "excellent"
                          ).length;
                          const cGood = list.filter(
                            (x) => x.rating === "good"
                          ).length;
                          const cAcc = list.filter(
                            (x) => x.rating === "acceptable"
                          ).length;
                          const cWeak = list.filter(
                            (x) => x.rating === "weak"
                          ).length;
                          return (
                            <tr key={assign.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3 font-semibold text-slate-900">
                                {teacher?.name}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                {subject?.name}
                              </td>
                              <td className="px-4 py-3 font-bold text-emerald-700">
                                {cExc}
                              </td>
                              <td className="px-4 py-3 font-bold text-blue-700">
                                {cGood}
                              </td>
                              <td className="px-4 py-3 font-bold text-amber-700">
                                {cAcc}
                              </td>
                              <td className="px-4 py-3 font-bold text-rose-700">
                                {cWeak}
                              </td>
                              <td className="px-4 py-3 font-bold text-slate-900">
                                {list.length}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. تقرير المدرس بكل تعليقاته */}
        {activeTab === "teacher-report" && (
          <div className="space-y-6">
            <div className="no-print flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-slate-900">
                  تقرير المدرس
                </h2>
                <div className="relative">
                  <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={teacherSearch}
                    onChange={(e) => {
                      const q = e.target.value;
                      setTeacherSearch(q);
                      const matched = db.teachers.find((t) =>
                        t.name.toLowerCase().includes(q.toLowerCase())
                      );
                      if (matched) setReportTeacherId(matched.id);
                    }}
                    placeholder="ابحث عن اسم المدرس..."
                    className="w-56 rounded-xl border border-slate-300 bg-white py-2 pr-9 pl-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <select
                  value={reportTeacherId}
                  onChange={(e) => setReportTeacherId(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {db.teachers
                    .filter((t) =>
                      t.name.toLowerCase().includes(teacherSearch.toLowerCase())
                    )
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                </select>
              </div>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              >
                <Printer className="h-4 w-4" />
                طباعة التقرير
              </button>
            </div>

            {reportTeacherId && (
              <div className="space-y-4">
                {(() => {
                  const teacher = db.teachers.find(
                    (t) => t.id === reportTeacherId
                  );
                  const teacherSurveys = termSurveys.filter(
                    (sv) => sv.teacher_id === reportTeacherId
                  );
                  const total = teacherSurveys.length;
                  return (
                    <>
                      <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <h3 className="text-lg font-bold text-slate-900">
                          {teacher?.name} —{" "}
                          {term === 1
                            ? "الفصل الدراسي الأول"
                            : "الفصل الدراسي الثاني"}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          إجمالي التقييمات في جميع الفصول:{" "}
                          <span className="font-bold text-slate-900">
                            {total}
                          </span>
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                          {(
                            [
                              "excellent",
                              "good",
                              "acceptable",
                              "weak",
                            ] as Rating[]
                          ).map((r) => {
                            const count = teacherSurveys.filter(
                              (sv) => sv.rating === r
                            ).length;
                            const pct =
                              total > 0 ? Math.round((count / total) * 100) : 0;
                            return (
                              <div
                                key={r}
                                className={`rounded-xl border p-3 ${RATING_COLORS[r].bg} ${RATING_COLORS[r].border}`}
                              >
                                <div className="text-xs font-semibold text-slate-600">
                                  {RATING_LABELS[r]}
                                </div>
                                <div
                                  className={`mt-1 text-xl font-extrabold ${RATING_COLORS[r].text}`}
                                >
                                  {count} / {total}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  ({pct}%)
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* تفصيل التقييمات لكل فصل يدرسه المدرس على حدة */}
                      {(() => {
                        const teacherAssignments = db.assignments.filter(
                          (a) => a.teacher_id === reportTeacherId
                        );
                        if (teacherAssignments.length === 0) return null;
                        return (
                          <div className="space-y-3">
                            <h4 className="text-base font-bold text-slate-800">
                              تفصيل التقييمات لكل فصل على حدة:
                            </h4>
                            <div className="grid gap-4 md:grid-cols-2">
                              {teacherAssignments.map((assign) => {
                                const cls = db.classes.find(
                                  (c) => c.id === assign.class_id
                                );
                                const subject = db.subjects.find(
                                  (s) => s.id === assign.subject_id
                                );
                                const classSurveys = teacherSurveys.filter(
                                  (sv) =>
                                    sv.class_id === assign.class_id &&
                                    sv.subject_id === assign.subject_id
                                );
                                const cTotal = classSurveys.length;
                                return (
                                  <div
                                    key={assign.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-4"
                                  >
                                    <div className="mb-3 flex items-center justify-between">
                                      <div className="font-bold text-slate-900">
                                        {cls?.grade_level} - فصل {cls?.name}
                                      </div>
                                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                                        {subject?.name}
                                      </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                      {(
                                        [
                                          "excellent",
                                          "good",
                                          "acceptable",
                                          "weak",
                                        ] as Rating[]
                                      ).map((r) => {
                                        const cnt = classSurveys.filter(
                                          (sv) => sv.rating === r
                                        ).length;
                                        const pct =
                                          cTotal > 0
                                            ? Math.round((cnt / cTotal) * 100)
                                            : 0;
                                        return (
                                          <div
                                            key={r}
                                            className={`rounded-xl border p-2.5 text-center ${RATING_COLORS[r].bg} ${RATING_COLORS[r].border}`}
                                          >
                                            <div className="text-[11px] font-semibold text-slate-600">
                                              {RATING_LABELS[r]}
                                            </div>
                                            <div
                                              className={`mt-0.5 text-base font-extrabold ${RATING_COLORS[r].text}`}
                                            >
                                              {cnt} / {cTotal}
                                            </div>
                                            <div className="text-[10px] text-slate-500">
                                              ({pct}%)
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}

                      <div className="space-y-3">
                        <h4 className="flex items-center gap-2 text-base font-bold text-slate-800">
                          <MessageSquare className="h-5 w-5 text-indigo-600" />
                          تعليقات أولياء الأمور حسب الفصول
                        </h4>
                        {teacherSurveys.length === 0 ? (
                          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                            لا توجد تقييمات أو تعليقات مسجلة لهذا المدرس في هذا
                            التيرم.
                          </div>
                        ) : (
                          teacherSurveys.map((sv) => {
                            const cls = db.classes.find(
                              (c) => c.id === sv.class_id
                            );
                            const student = db.students.find(
                              (s) => s.id === sv.student_id
                            );
                            const subject = db.subjects.find(
                              (s) => s.id === sv.subject_id
                            );
                            return (
                              <div
                                key={sv.id}
                                className="rounded-2xl border border-slate-200 bg-white p-4"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="text-sm font-semibold text-slate-800">
                                    فصل {cls?.name} • {subject?.name} • ولي أمر
                                    الطالب: {student?.name}
                                  </div>
                                  <span
                                    className={`rounded-full px-3 py-0.5 text-xs font-bold ${RATING_COLORS[sv.rating].badge}`}
                                  >
                                    {RATING_LABELS[sv.rating]}
                                  </span>
                                </div>
                                {sv.comment ? (
                                  <p className="mt-2 text-sm text-slate-700">
                                    &quot;{sv.comment}&quot;
                                  </p>
                                ) : (
                                  <p className="mt-2 text-xs italic text-slate-400">
                                    بدون تعليق إضافي
                                  </p>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* 5. شاشة تسكين المدرسين في الفصول والمواد */}
        {activeTab === "assignments" && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">
              تسكين المدرسين في الفصول والمواد
            </h2>

            {/* تسكين مدرس */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                ربط مدرس بفصل ومادة
              </h3>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    1. ابحث واختر المدرس
                  </label>
                  <input
                    type="text"
                    value={assignTeacherSearch}
                    onChange={(e) => {
                      const q = e.target.value;
                      setAssignTeacherSearch(q);
                      const matched = db.teachers.find((t) =>
                        t.name.toLowerCase().includes(q.toLowerCase())
                      );
                      if (matched) setAssignTeacherId(matched.id);
                    }}
                    placeholder="ابحث باسم المدرس..."
                    className="mb-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <select
                    value={assignTeacherId || db.teachers[0]?.id || ""}
                    onChange={(e) => setAssignTeacherId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {db.teachers
                      .filter((t) =>
                        t.name
                          .toLowerCase()
                          .includes(assignTeacherSearch.toLowerCase())
                      )
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    2. اختر الفصل (الفصول الثابتة)
                  </label>
                  <select
                    value={assignClassId || db.classes[0]?.id || ""}
                    onChange={(e) => setAssignClassId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                  >
                    {db.classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.grade_level} - فصل {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    3. اختر المادة (حسب مرحلة الفصل)
                  </label>
                  <select
                    value={assignSubjectId || db.subjects[0]?.id || ""}
                    onChange={(e) => setAssignSubjectId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                  >
                    {(() => {
                      const activeCls = db.classes.find(
                        (c) => c.id === (assignClassId || db.classes[0]?.id)
                      );
                      const stageSubs = activeCls
                        ? db.subjects.filter(
                            (s) => !s.stage || s.stage === activeCls.stage
                          )
                        : db.subjects;
                      const list = stageSubs.length > 0 ? stageSubs : db.subjects;
                      return list.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} {s.stage ? `(${s.stage})` : ""}
                        </option>
                      ));
                    })()}
                  </select>
                </div>
              </div>

              <button
                onClick={() => {
                  const tId = assignTeacherId || db.teachers[0]?.id;
                  const sId = assignSubjectId || db.subjects[0]?.id;
                  const cId = assignClassId || db.classes[0]?.id;
                  if (!tId || !sId || !cId) {
                    alert("تأكد من وجود مدرسين ومواد وفصول.");
                    return;
                  }
                  const exists = db.assignments.some(
                    (a) =>
                      a.teacher_id === tId &&
                      a.subject_id === sId &&
                      a.class_id === cId
                  );
                  if (exists) {
                    alert("هذا المدرس مسكّن بالفعل في نفس الفصل ونفس المادة.");
                    return;
                  }
                  updateDb({
                    ...db,
                    assignments: [
                      ...db.assignments,
                      {
                        id: `asg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                        teacher_id: tId,
                        subject_id: sId,
                        class_id: cId,
                      },
                    ],
                  });
                }}
                className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                + تسكين المدرس في الفصل
              </button>
            </div>

            {/* جدول التسكينات الحالية للمدرس المختار */}
            {(() => {
              const tId = assignTeacherId || db.teachers[0]?.id;
              const currentTeacher = db.teachers.find((t) => t.id === tId);
              const list = db.assignments.filter((a) => a.teacher_id === tId);
              return (
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="mb-3 text-base font-bold text-slate-900">
                    الفصول المسكّن بها المدرس:{" "}
                    <span className="text-indigo-600">
                      {currentTeacher?.name || "—"}
                    </span>{" "}
                    ({list.length})
                  </h3>
                  {list.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      لم يتم تسكين هذا المدرس في أي فصل بعد.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {list.map((a) => {
                        const cls = db.classes.find((c) => c.id === a.class_id);
                        const sub = db.subjects.find(
                          (s) => s.id === a.subject_id
                        );
                        return (
                          <div
                            key={a.id}
                            className="flex items-center justify-between py-2.5 text-sm"
                          >
                            <div>
                              <span className="font-bold text-slate-900">
                                فصل {cls?.name}
                              </span>{" "}
                              <span className="text-slate-500">
                                ({cls?.grade_level})
                              </span>{" "}
                              —{" "}
                              <span className="font-semibold text-indigo-600">
                                {sub?.name}
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                updateDb({
                                  ...db,
                                  assignments: db.assignments.filter(
                                    (x) => x.id !== a.id
                                  ),
                                });
                              }}
                              className="flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              حذف
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* 6. إدارة البيانات وتصفيرها */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">
              إدارة البيانات وتصفيرها
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
                <h3 className="font-bold text-rose-900">
                  تصفير جميع البيانات
                </h3>
                <p className="mt-1 text-xs text-rose-700">
                  يمسح الفصول والطلاب والمدرسين والتقييمات بالكامل للبدء من
                  جديد ببياناتك الحقيقية.
                </p>
                <button
                  onClick={handleResetAllData}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                  تصفير البيانات بالكامل
                </button>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <h3 className="font-bold text-amber-900">
                  مسح التقييمات فقط
                </h3>
                <p className="mt-1 text-xs text-amber-700">
                  يمسح استطلاعات الرأي فقط مع الإبقاء على أسماء الطلاب والمدرسين
                  والفصول.
                </p>
                <button
                  onClick={handleResetSurveysOnly}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  تصفير التقييمات فقط
                </button>
              </div>

              <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
                <h3 className="font-bold text-indigo-900">
                  استعادة البيانات التجريبية
                </h3>
                <p className="mt-1 text-xs text-indigo-700">
                  يعيد تحميل البيانات التجريبية الافتراضية لتجربة الموقع
                  والتقارير.
                </p>
                <button
                  onClick={handleRestoreDemo}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Database className="h-4 w-4" />
                  استعادة البيانات التجريبية
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <h3 className="font-bold text-emerald-900">
                استيراد الطلاب والفصول من ملف CSV
              </h3>
              <p className="mt-1 text-xs text-emerald-700">
                اختر ملف الـ CSV الذي يحتوي على أعمدة (student_id, name_ar,
                class_id, guardian_primary_phone) ليتم إضافة جميع الفصول
                والمراحل والطلاب تلقائياً.
              </p>
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
                <Database className="h-4 w-4" />
                اختر ملف الطلاب (CSV)
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleImportStudentsCsv}
                  className="hidden"
                />
              </label>
              <button
                onClick={() => {
                  updateDb({ ...db, teachers: REAL_TEACHERS });
                  setReportTeacherId(REAL_TEACHERS[0].id);
                  alert(`تم تحميل ${REAL_TEACHERS.length} مدرس بنجاح!`);
                }}
                className="mt-4 mr-3 inline-flex items-center gap-2 rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                <GraduationCap className="h-4 w-4" />
                تحميل قائمة المدرسين ({REAL_TEACHERS.length} مدرس)
              </button>
              <button
                onClick={() => {
                  updateDb({ ...db, subjects: REAL_SUBJECTS });
                  setAssignSubjectId(REAL_SUBJECTS[0].id);
                  alert(`تم تحميل دليل المواد الدراسية (${REAL_SUBJECTS.length} مادة) بنجاح!`);
                }}
                className="mt-4 mr-3 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <BookOpen className="h-4 w-4" />
                تحميل دليل المواد ({REAL_SUBJECTS.length} مادة)
              </button>
            </div>

            {/* إدارة المواد الدراسية (إضافة / حذف حسب المرحلة) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                إدارة المواد الدراسية ({db.subjects.length} مادة)
              </h3>
              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  placeholder="اسم المادة الجديدة..."
                  className="flex-1 min-w-[200px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <select
                  value={newSubjectStage}
                  onChange={(e) =>
                    setNewSubjectStage(e.target.value as SchoolStage)
                  }
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                >
                  {SCHOOL_STAGES.map((st) => (
                    <option key={st} value={st}>
                      المرحلة: {st}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    const name = newSubjectName.trim();
                    if (!name) return;
                    if (
                      db.subjects.some(
                        (s) =>
                          s.name.toLowerCase() === name.toLowerCase() &&
                          s.stage === newSubjectStage
                      )
                    ) {
                      alert("هذه المادة موجودة بالفعل في نفس المرحلة.");
                      return;
                    }
                    const newSub = {
                      id: `sub_${Date.now()}`,
                      name,
                      stage: newSubjectStage,
                    };
                    updateDb({
                      ...db,
                      subjects: [...db.subjects, newSub],
                    });
                    setNewSubjectName("");
                  }}
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  + إضافة مادة
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200">
                {db.subjects
                  .filter((sub) => !sub.stage || sub.stage === newSubjectStage)
                  .map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between px-4 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {sub.name}
                      </span>
                      {sub.stage && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                          {sub.stage}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        updateDb({
                          ...db,
                          subjects: db.subjects.filter((s) => s.id !== sub.id),
                        });
                      }}
                      className="flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function SurveyCard({
  teacherName,
  subjectName,
  initialRating,
  initialComment,
  onSave,
}: {
  teacherName: string;
  subjectName: string;
  initialRating?: Rating;
  initialComment: string;
  onSave: (rating: Rating, comment: string) => void;
}) {
  const [rating, setRating] = useState<Rating | undefined>(initialRating);
  const [comment, setComment] = useState(initialComment);

  useEffect(() => {
    setRating(initialRating);
    setComment(initialComment);
  }, [initialRating, initialComment]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-bold text-slate-900">{teacherName}</div>
          <div className="text-xs text-slate-500">المادة: {subjectName}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["excellent", "good", "acceptable", "weak"] as Rating[]).map(
            (r) => (
              <button
                key={r}
                onClick={() => {
                  setRating(r);
                  onSave(r, comment);
                }}
                className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                  rating === r
                    ? `${RATING_COLORS[r].bg} ${RATING_COLORS[r].text} ${RATING_COLORS[r].border} ring-2 ring-indigo-500/20`
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {RATING_LABELS[r]}
              </button>
            )
          )}
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="أضف تعليق ولي الأمر (اختياري)..."
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <button
          disabled={!rating}
          onClick={() => rating && onSave(rating, comment)}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          حفظ التعليق
        </button>
      </div>
    </div>
  );
}
