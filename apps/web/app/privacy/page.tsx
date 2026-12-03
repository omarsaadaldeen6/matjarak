import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/brand";

export const metadata: Metadata = { title: "سياسة الخصوصية" };

const sections = [
  {
    title: "ما نجمعه",
    body: "بيانات الحساب (الاسم، البريد، كلمة المرور المشفرة)، وبيانات المتجر التي تدخلها (منتجات، عملاء، طلبات، فواتير، مصروفات)، وبيانات تقنية محدودة (عنوان IP مجزَّأ، متصفح، وقت الوصول) لأغراض الأمان والتدقيق.",
  },
  {
    title: "لماذا نعالجها",
    body: "لتشغيل الخدمة، وحماية الحسابات من الوصول غير المصرح، وتنفيذ التزامات الفوترة، وتحسين موثوقية المنصة. لا نبيع بياناتك، ولا نستخدم بيانات متجرك للإعلانات.",
  },
  {
    title: "العزل بين المتاجر",
    body: "بيانات كل متجر معزولة على مستوى قاعدة البيانات عبر سياسات أمان الصفوف. الخادم يتحقق من عضويتك وصلاحيتك في كل طلب، ولا يثق بمعرّف متجر مرسل من المتصفح.",
  },
  {
    title: "الأمان",
    body: "نستخدم Argon2id لكلمات المرور، ورموز جلسة قصيرة العمر مع تدوير رموز التحديث، وتشفير الاتصال HTTPS، وسجلات تدقيق للإجراءات الحساسة. لا نسجّل كلمات المرور أو الرموز في السجلات، ولا نعرض تفاصيل أخطاء داخلية للمستخدم.",
  },
  {
    title: "من يصل إلى البيانات",
    body: "أنت وأعضاء متجرك وفق الصلاحيات التي تمنحها. فريق المنصة لا يطّلع على بيانات متجرك إلا عند حاجة تشغيلية مبررة أو التزام قانوني، وبأقل قدر ممكن. الوصول الإداري محصور بأدوار محددة ويُسجَّل.",
  },
  {
    title: "الاحتفاظ والنسخ",
    body: "نحتفظ ببياناتك ما دام حسابك نشطاً، وبعد الحذف لمدة تقنية محدودة تكفل اكتمال النسخ الاحتياطية. تُؤخذ نسخ احتياطية مشفرة وتُختبر استعادتها دورياً.",
  },
  {
    title: "حقوقك",
    body: "يمكنك تحديث بياناتك من التطبيق، وطلب تصدير بيانات متجرك أو حذف حسابك وفق القانون المعمول به. استعادة كلمة المرور متاحة بنفسك عبر البريد، وتُبطل كل الجلسات عند الاستخدام.",
  },
  {
    title: "ملفات تعريف الارتباط",
    body: "نستخدم ملفات أساسية فقط لتسجيل الدخول وحفظ المتجر النشط، بخصائص HttpOnly وSameSite. لا نستخدم أدوات تتبع إعلانية.",
  },
  {
    title: "التغييرات والتواصل",
    body: "قد نحدّث هذه السياسة عند إضافة ميزات جديدة، وسنوضح تاريخ التحديث. للأسئلة المتعلقة بالخصوصية أو الأمان، تواصل مع مسؤول المنصة من بريدك المسجّل.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="centered-shell" style={{ alignItems: "flex-start", paddingTop: 48 }}>
      <div className="card card--pad" style={{ maxWidth: 780, width: "100%" }}>
        <div className="flex items-center justify-between" style={{ marginBottom: 24 }}>
          <Link href="/"><Logo size={34} /></Link>
          <Link className="btn btn--ghost btn--sm" href="/">العودة للرئيسية</Link>
        </div>
        <h1 style={{ fontSize: 28, letterSpacing: "-0.02em" }}>سياسة الخصوصية</h1>
        <p className="muted small" style={{ marginTop: 6 }}>آخر تحديث: نوفمبر 2026 · مبادئ واضحة، بلا تفاصيل مخفية</p>
        <div className="stack-4" style={{ marginTop: 24 }}>
          {sections.map((section) => (
            <section key={section.title}>
              <h2 style={{ fontSize: 15.5, marginBottom: 6 }}>{section.title}</h2>
              <p className="small muted" style={{ lineHeight: 1.95 }}>{section.body}</p>
            </section>
          ))}
        </div>
        <div className="flex gap-2" style={{ marginTop: 22 }}>
          <Link className="btn btn--primary btn--sm" href="/register">إنشاء حساب</Link>
          <Link className="btn btn--outline btn--sm" href="/terms">شروط الاستخدام</Link>
        </div>
      </div>
    </div>
  );
}