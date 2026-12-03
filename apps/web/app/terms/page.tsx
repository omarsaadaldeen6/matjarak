import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/brand";

export const metadata: Metadata = { title: "شروط الاستخدام" };

const sections = [
  {
    title: "1. قبول الشروط",
    body: "بإنشاء حساب أو استخدام منصة متجرَك، فإنك توافق على هذه الشروط. إذا كنت تستخدم المنصة نيابة عن متجر أو شركة، فإنك تقرّ بصلاحيتك لتمثيلها وإلزامها بهذه الشروط.",
  },
  {
    title: "2. الحساب والمسؤولية",
    body: "أنت مسؤول عن دقة بيانات حسابك، وعن الحفاظ على سرية كلمة المرور، وعن كل نشاط يجري عبر حسابك. يجب استخدام بريد إلكتروني تملكه فعلاً، وتأكيده عند الطلب. يمنع مشاركة الحساب بين أشخاص متعددين؛ استخدم دعوات الموظفين بدلاً من ذلك.",
  },
  {
    title: "3. بيانات المتجر",
    body: "تبقى بيانات متجرك ملكاً لك. نحتفظ بها ونعالجها لتقديم الخدمة فقط، وفق سياسة الخصوصية. أنت مسؤول عن مشروعية البيانات التي تدخلها (منتجات، عملاء، فواتير) وعن الالتزام بالقوانين المحلية المعمول بها.",
  },
  {
    title: "4. الاستخدام المقبول",
    body: "يمنع استخدام المنصة لأي نشاط غير قانوني، أو محاولة الوصول إلى بيانات متجر آخر، أو تعطيل الخدمة، أو تجاوز ضوابط الصلاحيات، أو إجراء هندسة عكسية تهدف إلى استخراج أسرار المنصة.",
  },
  {
    title: "5. الأدوار والصلاحيات",
    body: "يمنح صاحب المتجر الأدوار والصلاحيات للموظفين. المنصة تفرض هذه الصلاحيات على الخادم وقاعدة البيانات، لكن صاحب المتجر يبقى مسؤولاً عن اختيار من يمنحه الوصول ومتابعة سجل التدقيق.",
  },
  {
    title: "6. الخطط والفوترة",
    body: "تبدأ الحسابات بالخطة المجانية وفق الحدود المعلنة. قد تُضاف خطط مدفوعة وحدود استخدام، وستُعرض شروطها بوضوح قبل التفعيل. لا تُفرض رسوم دون موافقة صريحة.",
  },
  {
    title: "7. تعليق الخدمة",
    body: "قد نعلّق أو نوقف الوصول عند وجود خطر أمني، أو إساءة استخدام، أو إخلال جوهري بهذه الشروط، مع إبلاغك حيثما أمكن. نحتفظ بحق تعديل الخدمة مع إشعار معقول للتغييرات الجوهرية.",
  },
  {
    title: "8. حدود المسؤولية",
    body: "تُقدَّم الخدمة كما هي ضمن حدود القانون. لا نتحمل مسؤولية القرارات التجارية المبنية على بيانات أدخلتها أو على انقطاعات خارجة عن سيطرتنا المعقولة. نلتزم بمعايير أمنية معقولة لحماية بياناتك.",
  },
];

export default function TermsPage() {
  return (
    <div className="centered-shell" style={{ alignItems: "flex-start", paddingTop: 48 }}>
      <div className="card card--pad" style={{ maxWidth: 780, width: "100%" }}>
        <div className="flex items-center justify-between" style={{ marginBottom: 24 }}>
          <Link href="/"><Logo size={34} /></Link>
          <Link className="btn btn--ghost btn--sm" href="/">العودة للرئيسية</Link>
        </div>
        <h1 style={{ fontSize: 28, letterSpacing: "-0.02em" }}>شروط الاستخدام</h1>
        <p className="muted small" style={{ marginTop: 6 }}>آخر تحديث: نوفمبر 2026 · تسري على كل حسابات متجرَك</p>
        <div className="stack-4" style={{ marginTop: 24 }}>
          {sections.map((section) => (
            <section key={section.title}>
              <h2 style={{ fontSize: 15.5, marginBottom: 6 }}>{section.title}</h2>
              <p className="small muted" style={{ lineHeight: 1.95 }}>{section.body}</p>
            </section>
          ))}
        </div>
        <div className="notice-line mt-4">
          <span>باستخدامك المنصة تكون قد قرأت هذه الشروط وسياسة الخصوصية وفهمت مسؤولياتك كصاحب متجر.</span>
        </div>
        <div className="flex gap-2" style={{ marginTop: 22 }}>
          <Link className="btn btn--primary btn--sm" href="/register">إنشاء حساب</Link>
          <Link className="btn btn--outline btn--sm" href="/privacy">سياسة الخصوصية</Link>
        </div>
      </div>
    </div>
  );
}