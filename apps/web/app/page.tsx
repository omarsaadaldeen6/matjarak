import Link from "next/link";
import { Logo } from "@/components/brand";
import { Icon } from "@/components/icons";
import { PLANS } from "@matjarak/shared";

const features = [
  {
    icon: "bag" as const,
    title: "طلبات ومبيعات",
    text: "طلبات بيع سريعة مع حالات واضحة، دفع نقدي أو آجل، وحساب تلقائي للباقي والربح.",
    tone: "teal",
  },
  {
    icon: "package" as const,
    title: "منتجات ومخزون",
    text: "باركود وSKU لكل منتج، تنبيهات نقص المخزون، وسجل حركات لا يمكن التلاعب به.",
    tone: "navy",
  },
  {
    icon: "users" as const,
    title: "عملاء وولاء",
    text: "ملف لكل عميل مع سجل شرائه وديونه ونقاط الولاء، وبحث فوري عند نقطة البيع.",
    tone: "violet",
  },
  {
    icon: "receipt" as const,
    title: "فواتير ومصروفات",
    text: "فواتير بترويسة متجرك، مصروفات مصنفة، وتقارير مالية تُفهم من نظرة واحدة.",
    tone: "amber",
  },
  {
    icon: "chart" as const,
    title: "تقارير دقيقة",
    text: "أفضل المنتجات، أداء الموظفين، هامش الربح، وتصدير جاهز للمحاسب.",
    tone: "teal",
  },
  {
    icon: "shield" as const,
    title: "فريق بصلاحيات",
    text: "أدوار جاهزة لكل وظيفة، صلاحيات دقيقة لكل موظف، وعزل كامل لبيانات كل متجر.",
    tone: "navy",
  },
];

const roles = [
  { role: "owner", label: "صاحب المتجر", desc: "تحكم كامل، فوترة، وصلاحيات الفريق", badge: "كامل" },
  { role: "manager", label: "مدير المتجر", desc: "العمليات اليومية، الموظفون، والإعدادات", badge: "تشغيل" },
  { role: "sales", label: "موظف مبيعات", desc: "الطلبات، العملاء، والفواتير", badge: "مبيعات" },
  { role: "inventory", label: "موظف مخزون", desc: "المنتجات، الكميات، وحركات المخزون", badge: "مخزون" },
  { role: "accountant", label: "محاسب", desc: "الفواتير، المصروفات، والتقارير فقط", badge: "مالية" },
];

const faqs = [
  {
    q: "هل بيانات متجري معزولة عن بقية المتاجر؟",
    a: "نعم. العزل مطبّق على مستوى قاعدة البيانات عبر سياسات Row-Level Security، وليس عبر الواجهة فقط. كل استعلام يُفحص بدقة العضوية والصلاحية، والخادم لا يثق أبداً بمعرّف متجر قادم من المتصفح.",
  },
  {
    q: "هل أحتاج بطاقة بنكية للتجربة؟",
    a: "لا. تبدأ بالخطة المجانية وتُنشئ متجرك فوراً. الخطط المدفوعة تُفعّل لاحقاً داخل التطبيق عند الحاجة لعدد أكبر من المنتجات أو الموظفين.",
  },
  {
    q: "هل يعمل على الهاتف؟",
    a: "نعم، الواجهة متجاوبة مع الهاتف والتابلت. التثبيت كتطبيق PWA والعمل دون اتصال يُفعّلان في مرحلة لاحقة مع اختبار المزامنة.",
  },
  {
    q: "ما الفرق بين هذا وبين جداول إكسل؟",
    a: "إكسل لا يمنع موظفاً من رؤية بيانات لا تخصه، ولا يحفظ سجل تدقيق، ولا يحسب مخزونك تلقائياً. متجرَك يمنح كل موظف شاشته وصلاحياته، ويكشف الأخطاء والدسكات فوراً.",
  },
];

export default function LandingPage() {
  return (
    <>
      <header className="site-header">
        <div className="mj-container site-header__inner">
          <Link href="/" aria-label="متجرَك — الصفحة الرئيسية">
            <Logo size={38} />
          </Link>
          <nav className="nav-links" aria-label="التنقل الرئيسي">
            <a className="nav-link" href="#features">المميزات</a>
            <a className="nav-link" href="#roles">الفريق</a>
            <a className="nav-link" href="#pricing">الأسعار</a>
            <a className="nav-link" href="#faq">الأسئلة</a>
          </nav>
          <div className="site-header__actions">
            <Link className="btn btn--ghost btn--sm" href="/login">دخول</Link>
            <Link className="btn btn--primary btn--sm" href="/register">
              ابدأ مجاناً
              <Icon name="arrowLeft" size={16} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="mj-container hero__grid">
            <div className="fade-up">
              <span className="eyebrow">
                <span className="dot" />
                منصة إدارة متاجر عربية — الأساس جاهز
              </span>
              <h1>
                متجرك يستحق
                <br />
                إدارة <span className="accent">تحمل عنه</span> التفاصيل
              </h1>
              <p className="hero__lead">
                مبيعاتك، مخزونك، عملاؤك، فواتيرك وفريقك… في منصة واحدة تتحدث لغتك، تحمي بياناتك،
                وتمنح كل موظف ما يحتاجه فقط. بلا جداول متفرقة ولا أرقام مشكوك فيها.
              </p>
              <div className="hero__actions">
                <Link className="btn btn--primary btn--lg" href="/register">
                  أنشئ متجرك مجاناً
                  <Icon name="arrowLeft" size={18} />
                </Link>
                <a className="btn btn--outline btn--lg" href="#features">
                  تعرّف على المنصة
                </a>
              </div>
              <div className="hero__meta">
                <div className="hero__meta-item"><Icon name="shield" size={16} /> عزل بيانات لكل متجر</div>
                <div className="hero__meta-item"><Icon name="users" size={16} /> 5 أدوار وصلاحيات دقيقة</div>
                <div className="hero__meta-item"><Icon name="globe" size={16} /> عربي RTL بالكامل</div>
              </div>
              <p className="hero__note">
                الأسعار بالدولار الأمريكي. تبدأ بالخطة المجانية دون بطاقة، ويمكنك الترقية متى شئت.
              </p>
            </div>

            <div className="hero__visual fade-up-2" aria-label="معاينة واجهة لوحة التحكم">
              <div className="hero-blob" />
              <div className="mock">
                <div className="mock__window">
                  <div className="mock__bar">
                    <div className="mock__dots"><i /><i /><i /></div>
                    <span className="mock__url">app.matjarak.com/dashboard</span>
                  </div>
                  <div className="mock__body">
                    <div className="mock__main">
                      <div className="mock__head">
                        <div>
                          <div className="mock__title">لوحة التحكم</div>
                          <div className="mock__sub">نظرة سريعة على متجرك اليوم</div>
                        </div>
                        <div className="mock__avatar" />
                      </div>
                      <div className="mock__stats">
                        <div className="mock__stat"><span>طلبات اليوم</span><b>18</b><i /></div>
                        <div className="mock__stat"><span>مبيعات اليوم</span><b>1.2م</b><i style={{ width: "52%", background: "#17414f" }} /></div>
                        <div className="mock__stat"><span>منتجات منخفضة</span><b>3</b><i style={{ width: "30%", background: "#a66a0b" }} /></div>
                      </div>
                      <div className="mock__chart">
                        <div className="mock__bar-item muted" style={{ height: "38%" }} />
                        <div className="mock__bar-item muted" style={{ height: "55%" }} />
                        <div className="mock__bar-item" style={{ height: "48%" }} />
                        <div className="mock__bar-item muted" style={{ height: "70%" }} />
                        <div className="mock__bar-item" style={{ height: "88%" }} />
                        <div className="mock__bar-item muted" style={{ height: "62%" }} />
                        <div className="mock__bar-item" style={{ height: "96%" }} />
                        <div className="mock__bar-item muted" style={{ height: "74%" }} />
                      </div>
                      <div className="mock__rows">
                        <div className="mock__row"><span className="dotline" /><span className="txt" /><span className="val" /></div>
                        <div className="mock__row"><span className="dotline" style={{ background: "#a66a0b" }} /><span className="txt" /><span className="val" /></div>
                        <div className="mock__row"><span className="dotline" /><span className="txt" /><span className="val" /></div>
                      </div>
                    </div>
                    <div className="mock__side">
                      <div className="mock__brand"><b>م</b> متجرَك</div>
                      <div className="mock__navline is-active w75" />
                      <div className="mock__navline w60" />
                      <div className="mock__navline w80" />
                      <div className="mock__navline w45" />
                      <div className="mock__navline w75" />
                      <div className="mock__navline w60" />
                      <div className="mock__chip">خطة مجانية<br />25 منتجاً</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="float-card float-card--orders">
                <div className="float-card__icon float-card__icon--teal"><Icon name="checkCircle" size={18} /></div>
                <div><b>طلب مكتمل</b><span>تم تحديث المخزون تلقائياً</span></div>
              </div>
              <div className="float-card float-card--stock">
                <div className="float-card__icon float-card__icon--amber"><Icon name="alert" size={18} /></div>
                <div><b>تنبيه مخزون</b><span>3 منتجات تحت الحد الأدنى</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="trust-strip">
          <div className="mj-container trust-strip__inner">
            <span className="trust-strip__label">مبني على قواعد واضحة</span>
            <div className="trust-strip__items">
              <div className="trust-item"><Icon name="shieldCheck" size={16} /> أمان OWASP ASVS</div>
              <div className="trust-item"><Icon name="lock" size={16} /> Argon2id + جلسات دوّارة</div>
              <div className="trust-item"><Icon name="copy" size={16} /> سجل تدقيق كامل</div>
              <div className="trust-item"><Icon name="globe" size={16} /> تعدد متاجر حقيقي</div>
              <div className="trust-item"><Icon name="refresh" size={16} /> خطة نسخ احتياطي مشفّر</div>
            </div>
          </div>
        </section>

        <section className="section" id="features">
          <div className="mj-container">
            <div className="section-head">
              <span className="kicker"><Icon name="sparkles" size={15} /> وحدة واحدة… كل اليوم</span>
              <h2>أدوات يعتمد عليها متجرك كل يوم</h2>
              <p>
                صُمّمت كل شاشة لتُنجز العمل بسرعة: بيع، تسجيل، متابعة، ومراجعة. وكل رقم تراه
                محسوب من بيانات متجرك الفعلية — لا بيانات وهمية ولا تقديرات.
              </p>
            </div>
            <div className="feature-grid">
              {features.map((feature) => (
                <article className="feature-card" key={feature.title}>
                  <div className={`feature-card__icon feature-card__icon--${feature.tone}`}>
                    <Icon name={feature.icon} size={23} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--tint" id="roles">
          <div className="mj-container roles-band">
            <div>
              <span className="kicker" style={{ color: "var(--mj-teal-700)", fontWeight: 700, fontSize: 12, letterSpacing: "0.08em" }}>
                لكل شخص… شاشته
              </span>
              <h2 style={{ fontSize: "clamp(26px, 2.8vw, 36px)", margin: "12px 0 14px", letterSpacing: "-0.025em" }}>
                فريقك يعمل بثقة… وأنت مطمئن
              </h2>
              <p style={{ color: "var(--mj-text-muted)", fontSize: 15, lineHeight: 1.9, maxWidth: 500 }}>
                أدوار جاهزة تغطي احتياجات متجرك، مع إمكانية منح صلاحية إضافية لموظف محدد دون
                منحه كل شيء. كل إجراء حساس يُسجَّل في سجل التدقيق، وكل طلب يُتحقق من صلاحيته
                على الخادم قبل التنفيذ.
              </p>
              <div className="notice-line mt-4" style={{ background: "#fff", maxWidth: 460 }}>
                <Icon name="shieldCheck" size={17} />
                لا يكفي إخفاء صفحة في الواجهة: كل استعلام في قاعدة البيانات يُفحص بدقة العضوية
                والصلاحية، وبيانات كل متجر معزولة على مستوى الصفوف.
              </div>
            </div>
            <div className="role-list">
              {roles.map((role) => (
                <div className="role-item" key={role.role}>
                  <div className="role-item__icon"><Icon name="user" size={18} /></div>
                  <div>
                    <b>{role.label}</b>
                    <span>{role.desc}</span>
                  </div>
                  <span className="badge badge--neutral">{role.badge}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="mj-container">
            <div className="section-head">
              <span className="kicker"><Icon name="zap" size={15} /> من التسجيل إلى أول عملية</span>
              <h2>ثلاث خطوات… متجرك جاهز</h2>
              <p>بلا إعدادات معقدة ولا ملفات استيراد إجبارية. أنشئ حسابك، سمِّ متجرك، وابدأ.</p>
            </div>
            <div className="steps-grid">
              <div className="step-card">
                <div className="step-card__num mj-num">01</div>
                <h3>أنشئ حسابك</h3>
                <p>بريد إلكتروني وكلمة مرور قوية. نتحقق من بريدك لحماية حسابك وإشعارات الأمان.</p>
              </div>
              <div className="step-card">
                <div className="step-card__num mj-num">02</div>
                <h3>سمِّ متجرك وحدد عملتك</h3>
                <p>العملة والمنطقة الزمنية وترويسة الفاتورة — كل ذلك قابل للتعديل لاحقاً من الإعدادات.</p>
              </div>
              <div className="step-card">
                <div className="step-card__num mj-num">03</div>
                <h3>ادعُ فريقك وابدأ</h3>
                <p>دعوة بالبريد مع الدور والصلاحيات المحددة. كل موظف يرى ما يخصه فقط.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section section--tint" id="pricing">
          <div className="mj-container">
            <div className="section-head">
              <span className="kicker"><Icon name="creditCard" size={15} /> أسعار واضحة</span>
              <h2>خطط تنمو مع متجرك</h2>
              <p>ابدأ مجاناً. ارتقِ عندما تحتاج مساحة أكبر — يمكنك الترقية أو الإلغاء في أي وقت.</p>
            </div>
            <div className="pricing-grid">
              {PLANS.map((plan) => {
                const featured = plan.code === "pro";
                return (
                  <article className={`price-card ${featured ? "price-card--featured" : ""}`} key={plan.code}>
                    {featured ? <span className="price-card__badge">الأكثر اختياراً</span> : null}
                    <h3>الخطة {plan.nameAr}</h3>
                    <p className="price-sub">
                      {plan.code === "free" ? "لمتجر صغير يبدأ رحلته" : plan.code === "basic" ? "لمتجر نشط يومياً" : "للفرق والمتاجر المتنامية"}
                    </p>
                    <div className="price-value mj-num">
                      ${plan.priceMonthly}
                      <small> / شهرياً</small>
                    </div>
                    <ul className="price-features">
                      <li><Icon name="check" size={15} /> حتى {plan.limits.products ?? "∞"} منتجاً</li>
                      <li><Icon name="check" size={15} /> حتى {plan.limits.monthlyOrders ?? "∞"} طلباً شهرياً</li>
                      <li><Icon name="check" size={15} /> حتى {plan.limits.employees} موظفاً إضافياً</li>
                      <li><Icon name="check" size={15} /> سجل مخزون {plan.limits.inventoryLogDays} يوماً</li>
                      <li>
                        <Icon name={plan.limits.reports ? "check" : "close"} size={15} />
                        {plan.limits.reports ? "تقارير متقدمة" : "تقارير أساسية فقط"}
                      </li>
                      <li>
                        <Icon name={plan.limits.export ? "check" : "close"} size={15} />
                        {plan.limits.export ? "تصدير Excel وPDF" : "تصدير غير متاح"}
                      </li>
                    </ul>
                    <Link
                      href="/register"
                      className={`btn ${featured ? "btn--white" : plan.code === "basic" ? "btn--primary" : "btn--outline"} btn--block`}
                    >
                      {plan.code === "free" ? "ابدأ مجاناً" : "اختر الخطة"}
                    </Link>
                  </article>
                );
              })}
            </div>
            <p className="text-center small muted" style={{ marginTop: 18 }}>
              الأسعار بالدولار الأمريكي، وتُحسب الفوترة الشهرية. تُفعَّل الدفعات والاشتراكات داخل التطبيق في مرحلة الفوترة.
            </p>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="mj-container">
            <div className="section-head">
              <span className="kicker"><Icon name="info" size={15} /> قبل أن تبدأ</span>
              <h2>أسئلة يسألها أصحاب المتاجر</h2>
            </div>
            <div className="faq-list">
              {faqs.map((faq) => (
                <details className="faq-item" key={faq.q}>
                  <summary>{faq.q}</summary>
                  <div className="faq-item__body">{faq.a}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--tight">
          <div className="mj-container">
            <div className="cta-panel">
              <div>
                <h2>متجرك يستحق نظاماً يعرف قيمته</h2>
                <p>أنشئ متجرك اليوم، وادعُ فريقك، وابدأ من بياناتك الحقيقية — مجاناً.</p>
              </div>
              <Link className="btn btn--white btn--lg" href="/register">
                ابدأ الآن
                <Icon name="arrowLeft" size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="mj-container">
          <div className="site-footer__grid">
            <div>
              <Logo variant="light" size={38} />
              <p>
                منصة عربية لإدارة المتاجر، مبنية على عزل بيانات صارم وتجربة عربية أولاً.
                صُمّمت للمتاجر التي تنمو بثقة.
              </p>
            </div>
            <div>
              <h4>المنصة</h4>
              <ul>
                <li><a href="#features">المميزات</a></li>
                <li><a href="#roles">الفريق والصلاحيات</a></li>
                <li><a href="#pricing">الأسعار</a></li>
                <li><a href="#faq">الأسئلة الشائعة</a></li>
              </ul>
            </div>
            <div>
              <h4>ابدأ</h4>
              <ul>
                <li><Link href="/register">إنشاء حساب</Link></li>
                <li><Link href="/login">تسجيل الدخول</Link></li>
                <li><Link href="/forgot-password">استعادة كلمة المرور</Link></li>
              </ul>
            </div>
            <div>
              <h4>قانوني</h4>
              <ul>
                <li><Link href="/terms">شروط الاستخدام</Link></li>
                <li><Link href="/privacy">سياسة الخصوصية</Link></li>
              </ul>
            </div>
          </div>
          <div className="site-footer__bottom">
            <span>© {new Date().getFullYear()} متجرَك — جميع الحقوق محفوظة.</span>
            <span className="site-footer__badges">
              <span>صُنع بعناية للمتاجر العربية</span>
              <span>المرحلة الأولى — الأساس</span>
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}