# دليل رفع نظام استطلاع آراء أولياء الأمور (Supabase + GitHub + Vercel)

## الترتيب الصحيح:
1. **Supabase** (تجهيز قاعدة البيانات)
2. **GitHub** (رفع كود المشروع)
3. **Vercel** (نشر الموقع أونلاين)

---

## الخطوة 1: تجهيز قاعدة البيانات على Supabase
1. ادخل على [https://supabase.com](https://supabase.com) وسجّل الدخول، ثم أنشئ مشروعاً جديداً (**New Project**).
2. من القائمة الجانبية افتح **SQL Editor** ← اضغط **New Query**.
3. افتح ملف `supabase/schema.sql` الموجود في مجلد المشروع، انسخ محتواه بالكامل، الصقه في Supabase، واضغط **Run**.
4. من القائمة الجانبية افتح **Project Settings** ← **API**، وانسخ القيمتين التاليتين (ستحتاجهما في الخطوة 3):
   - `Project URL`
   - `anon public` key

---

## الخطوة 2: رفع المشروع على GitHub (بدون `node_modules`)
1. ادخل على [https://github.com](https://github.com) وأنشئ مستودعاً جديداً (**New Repository**) باسم مثلاً `school-survey`.
2. افتح `cmd.exe` داخل مجلد المشروع:
   ```cmd
   cd "C:\Users\Anglo Admin 19\.gemini\antigravity\scratch\school-survey"
   ```
3. نفّذ الأوامر التالية بالترتيب (استبدل `USERNAME` باسم حسابك على GitHub):
   ```cmd
   git init
   git add .
   git commit -m "Initial commit - Anglo American School Survey"
   git branch -M main
   git remote add origin https://github.com/USERNAME/school-survey.git
   git push -u origin main
   ```
   *(ملاحظة: ملف `.gitignore` سيمنع رفع مجلد `node_modules` و `.next` تلقائياً).*

---

## الخطوة 3: نشر الموقع على Vercel
1. ادخل على [https://vercel.com](https://vercel.com) وسجّل الدخول بحساب **GitHub**.
2. اضغط **Add New...** ← **Project**.
3. اختر مستودع `school-survey` واضغط **Import**.
4. افتح قسم **Environment Variables** وأضف المتغيرين التاليين من الخطوة 1:
   - الاسم: `NEXT_PUBLIC_SUPABASE_URL` ← القيمة: رابط مشروعك من Supabase
   - الاسم: `NEXT_PUBLIC_SUPABASE_ANON_KEY` ← القيمة: مفتاح `anon public` من Supabase
5. اضغط **Deploy**، وانتظر دقيقة واحدة ليظهر لك الرابط المباشر للموقع!
