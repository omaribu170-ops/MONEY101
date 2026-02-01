# MONEY 101 - ورشة إدارة المال

<div align="center">

![MONEY 101](https://img.shields.io/badge/MONEY-101-gold?style=for-the-badge&labelColor=black)
![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat-square&logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=flat-square&logo=supabase)

**ورشة عمل حصرية لتعلم أساسيات إدارة المال والثروة**

</div>

---

## ✨ المميزات

### 🌐 الصفحة العامة
- ✅ تصميم فاخر بألوان الأسود والذهبي
- ✅ مشغل فيديو YouTube (يُجلب من قاعدة البيانات)
- ✅ محرك اختبار ديناميكي مع نظام نقاط مخصص
- ✅ نموذج تسجيل (الاسم، الواتساب، البريد الإلكتروني)
- ✅ رسالة شكر احترافية بدون إظهار النتيجة
- ✅ دعم كامل للغة العربية (RTL)
- ✅ تصميم متجاوب للجوال

### 👨‍💼 لوحة تحكم الأدمن
- ✅ تسجيل دخول آمن
- ✅ عرض جميع المتقدمين مع إجاباتهم ونتائجهم
- ✅ إدارة الأسئلة (إضافة/تعديل/حذف)
- ✅ تحديد نقاط مخصصة لكل خيار
- ✅ إدارة فيديو الصفحة الرئيسية
- ✅ إعداد درجة النجاح (مخفية عن المستخدمين)

---

## 🚀 الإعداد المحلي

### المتطلبات
- Node.js 18+ 
- حساب Supabase (مجاني)

### 1. تثبيت الاعتماديات

```bash
cd money101
npm install
```

### 2. إعداد Supabase

1. أنشئ مشروع جديد على [supabase.com](https://supabase.com)
2. اذهب إلى **SQL Editor**
3. انسخ محتوى ملف `supabase-schema.sql` والصقه
4. اضغط **Run** لتنفيذ الأوامر

### 3. إعداد متغيرات البيئة

أنشئ ملف `.env` في المجلد الرئيسي:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> 💡 تجد هذه القيم في: **Project Settings > API**

### 4. إنشاء مستخدم Admin

1. اذهب إلى **Authentication > Settings**
2. تأكد من تفعيل **Email** في Auth Providers
3. اذهب إلى **Authentication > Users**
4. اضغط **Add User** وأدخل بريد وكلمة مرور للإدمن

### 5. تشغيل التطبيق

```bash
npm run dev
```

افتح المتصفح على: `http://localhost:5173`

---

## 🌍 النشر على Vercel

### الخطوة 1: رفع الكود على GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/money101.git
git push -u origin main
```

### الخطوة 2: ربط Vercel

1. اذهب إلى [vercel.com](https://vercel.com) وسجّل الدخول
2. اضغط **Add New > Project**
3. قم باستيراد المستودع من GitHub
4. في **Environment Variables** أضف:
   
   | Name | Value |
   |------|-------|
   | `VITE_SUPABASE_URL` | `https://your-project.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | `your-anon-key` |

5. اضغط **Deploy**

### الخطوة 3: إعدادات التوجيه (مهم!)

أنشئ ملف `vercel.json` في المجلد الرئيسي:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

هذا ضروري لعمل React Router بشكل صحيح.

---

## 📁 هيكل المشروع

```
money101/
├── public/
├── src/
│   ├── admin/                 # مكونات لوحة التحكم
│   │   ├── QuizManager.jsx    # إدارة الأسئلة
│   │   ├── Settings.jsx       # الإعدادات
│   │   ├── SubmissionsTable.jsx # جدول المتقدمين
│   │   └── VideoManager.jsx   # إدارة الفيديو
│   ├── components/            # مكونات الصفحة العامة
│   │   ├── Hero.jsx           # قسم الهيرو
│   │   ├── LeadForm.jsx       # نموذج التسجيل
│   │   ├── Quiz.jsx           # محرك الاختبار
│   │   └── ThankYou.jsx       # صفحة الشكر
│   ├── hooks/
│   │   └── useAuth.jsx        # هوك المصادقة
│   ├── lib/
│   │   └── supabase.js        # عميل Supabase
│   ├── pages/
│   │   ├── AdminLogin.jsx     # صفحة دخول الأدمن
│   │   ├── Dashboard.jsx      # لوحة التحكم
│   │   └── Landing.jsx        # الصفحة الرئيسية
│   ├── App.jsx                # التطبيق الرئيسي
│   ├── index.css              # الأنماط
│   └── main.jsx               # نقطة الدخول
├── supabase-schema.sql        # مخطط قاعدة البيانات
├── .env.example               # نموذج متغيرات البيئة
└── package.json
```

---

## 🔗 الروابط

| الصفحة | الرابط |
|--------|--------|
| الصفحة الرئيسية | `/` |
| دخول الأدمن | `/admin` |
| لوحة التحكم | `/admin/dashboard` |
| إدارة الأسئلة | `/admin/dashboard/quiz` |
| إدارة الفيديو | `/admin/dashboard/video` |
| الإعدادات | `/admin/dashboard/settings` |

---

## 🎨 نظام الألوان

| اللون | الكود | الاستخدام |
|-------|-------|----------|
| أسود | `#0a0a0a` | الخلفية الرئيسية |
| رمادي داكن | `#1a1a1a` | البطاقات |
| ذهبي | `#D4AF37` | العناصر المميزة |
| ذهبي فاتح | `#FFD700` | التأثيرات |
| أبيض | `#FFFFFF` | النصوص |

---

## 📝 ملاحظات مهمة

1. **الخط**: التطبيق يستخدم خط **Cairo** من Google Fonts
2. **RTL**: جميع الصفحات تدعم الاتجاه من اليمين لليسار
3. **النتيجة**: لا يرى المستخدم نتيجته - فقط الأدمن يراها
4. **الأمان**: RLS مفعّل على جميع الجداول في Supabase

---

## 🛠️ التقنيات المستخدمة

- **React 19** - مكتبة واجهات المستخدم
- **Vite** - أداة البناء
- **Tailwind CSS** - التنسيق
- **Supabase** - قاعدة البيانات والمصادقة
- **Lucide React** - الأيقونات
- **React Router** - التوجيه

---

## 📄 الترخيص

هذا المشروع للاستخدام الخاص. جميع الحقوق محفوظة © 2026

---

<div align="center">

**صُنع بـ ❤️ لورشة MONEY 101**

</div>
