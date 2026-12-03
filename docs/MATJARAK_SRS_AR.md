ممتاز. خلينا نتعامل مع المشروع على أنه منتج تجاري حقيقي، وليس مشروع تدريب أو واجهة نعرضها في معرض أعمالك فقط.

سأكتب لك مواصفات المشروع كأنها وثيقة تسليم لفريق تطوير برمجيات (Software Requirements Specification)، بحيث تستطيع إعطاءها لـ Qoder أو Copilot أو العمل عليها بنفسك.

سأعتمد مبدئياً على:

- **Frontend:** React.js.
- **Backend:** Node.js + Express.js.
- **Database:** PostgreSQL.
- **ORM:** Prisma.
- **Architecture:** SaaS متعدد المتاجر (Multi-Tenant).
- **Language:** العربية أولاً مع دعم الإنجليزية.
- **Platform:** Web App + PWA، تعمل على الكمبيوتر والموبايل والتابلت.

# **وثيقة المشروع: متجرَك – Matjarak**

[MOHSSILH](https://images.openai.com/static-rsc-4/eGKOQPpyZ8qLpMXeLYNFyXzsKlAhtj5gt4y4F6DKbSbXx9mit2e8yrPDRw4De6JWKVnzRkwT2d9U5epzrihrIQoTQpQIaFMDF3tPN1haopeaA-dJHDOKJ1U6z64R-63OsJINPi222I-obIKIqO5L14oWeLDEUF9rhxbNVsFxkEk?purpose=inline)

[SkuNexus — Inventory, Order & Warehouse Management Platform](https://images.openai.com/static-rsc-4/xZrA0S0P0cx_y_0lDu3NErlhY-ODpqNxwPFhs8zAQnvK0SufFZbV6I3rhafUE_RcKYIrWSH96w1xLela_bgvr9fdvQA8Oymr34mJjdjPyTlqggomRiIEuF5QdlYE7QIWInE0V7QxQ4YLQx7Wv-QdmHgl6D7GK1DjmNTDzLZvJ4E?purpose=inline)

[Page365 Order Management System for Online Seller](https://images.openai.com/static-rsc-4/bVhn7XyFB0qbXWzn9rtl5-2SJU8vW8SBZHlWqYNWz2Y_2pNOBy7b0RfQBhlEwS80KTlYas_ednnttOP6wNcX9GA-nDscvrZSCmoDG6wUu1NOX8BDL1mQo__lArxVqkm0rnnKyMVnnkZDF3OIKOuCXopAqkgIOwuze--Lo_4dgN0?purpose=inline)

16

# **متجرَك | Matjarak**

منصة ذكية لإدارة المتاجر والمبيعات والمخزون والطلبات

SaaS Product

Multi-Tenant

Arabic RTL

Production Ready

## **1. فكرة المنتج والهدف**

متجرَك هو نظام SaaS يساعد أصحاب المتاجر الصغيرة والمتوسطة، وخاصة الذين يبيعون عبر Instagram وWhatsApp وFacebook، على إدارة عملياتهم التجارية من مكان واحد.

بدلاً من استخدام:

- دفتر لتسجيل الطلبات.
- Excel لمتابعة المخزون.
- محادثات واتساب لمعرفة حالة الطلب.
- آلة حاسبة لمعرفة الأرباح.
- ملفات منفصلة لتسجيل العملاء.

يجمع متجرَك كل ذلك في منصة واحدة.

**القيمة الأساسية:** صاحب المتجر يستطيع معرفة ماذا باع، وماذا بقي في المخزون، ومن هم عملاؤه، وما هي طلباته وأرباحه، دون الحاجة إلى عدة أدوات مختلفة.

## **2. أنواع المستخدمين والصلاحيات**

يجب أن يكون النظام متعدد المستخدمين، مع فصل بيانات كل متجر عن الآخر.

| الدور              | الصلاحيات                     |
| ------------------ | ----------------------------- |
| Super Admin        | إدارة المنصة بالكامل          |
| Store Owner        | التحكم الكامل بمتجره          |
| Store Manager      | إدارة العمليات والموظفين      |
| Sales Employee     | العملاء والطلبات والمبيعات    |
| Inventory Employee | المنتجات والمخزون             |
| Accountant         | الفواتير والمصروفات والتقارير |

يجب أن يستطيع صاحب المتجر إضافة موظفين وتحديد صلاحياتهم.

**شرط أمني أساسي:** كل استعلام إلى قاعدة البيانات يجب أن يتحقق من هوية المستخدم وانتمائه إلى المتجر وصلاحيته. لا يكفي إخفاء الصفحات من الواجهة الأمامية.

# **3. الوحدات البرمجية الرئيسية**

هذه هي النواة الأساسية للمنتج.

## **الوحدة الأولى: لوحة التحكم Dashboard**

[Invendor - SaaS Inventory Dashboard by Andy 🦄 on Dribbble](https://images.openai.com/static-rsc-4/d33lTNodWev_hgvj9VKIOvfBgn9fiCC5aPYVv_e_Ztkgy_-qpPJd2JLbeBI7tDmLvxwFAvFVXlhw4sPtpXquxtTzykfUMYn104ND5cW-xIqD3Iq-1aDlW23cBmb-507EA0zDwX1V1o6uq2yel4NUSVwP4Lr-Md3EdyD71AIFwx8?purpose=inline)

تكون أول صفحة تظهر بعد تسجيل الدخول.

المعلومات المطلوبة:

1. إجمالي المبيعات اليوم.
2. إجمالي المبيعات هذا الشهر.
3. عدد الطلبات الجديدة.
4. الطلبات قيد التجهيز.
5. الطلبات المكتملة.
6. الطلبات الملغاة.
7. قيمة المخزون الحالي.
8. المنتجات منخفضة المخزون.
9. إجمالي المصروفات.
10. صافي الربح التقديري.
11. أفضل المنتجات مبيعاً.
12. رسم بياني للمبيعات.

**الوظائف البرمجية:**

- فلترة البيانات حسب اليوم والأسبوع والشهر والسنة.
- اختيار فترة زمنية مخصصة.
- مقارنة المبيعات بالفترة السابقة.
- تحديث البيانات بعد تسجيل عملية جديدة.
- عدم احتساب الطلبات الملغاة ضمن المبيعات.

يجب أن تكون كل الأرقام محسوبة من قاعدة البيانات، وليس بيانات ثابتة أو أرقاماً تجريبية.

## **الوحدة الثانية: إدارة المنتجات Products**

[StockMind — AI Inventory Management & Bill of Materials for Small Business](https://images.openai.com/static-rsc-4/ekvH_Ziuh97rTV7hacarCW6QQmq_4C9W_nmwMTtAer9sv3OiC48RsgqXRO8hY5kMEoB5NB0zllLxDLCJx2W1iqj7i9TtFKZvxcirhQNR3eWhtpXCCPVeFdt440aCISYAtU0lOtSNLCqnEjKgkniHbZv36YznigwTN5PBE3xkoUA?purpose=inline)

كل منتج يجب أن يحتوي على:

| الحقل          | الوصف            |
| -------------- | ---------------- |
| Product ID     | معرف فريد        |
| Name           | اسم المنتج       |
| SKU            | رمز المنتج       |
| Barcode        | الباركود اختياري |
| Description    | وصف المنتج       |
| Category       | التصنيف          |
| Purchase Price | سعر الشراء       |
| Selling Price  | سعر البيع        |
| Quantity       | الكمية           |
| Minimum Stock  | حد التنبيه       |
| Product Image  | صورة المنتج      |
| Status         | نشط أو مؤرشف     |

الوظائف:

- إضافة منتج وتعديله وحذفه أو أرشفته.
- البحث بالاسم أو الرمز أو الباركود.
- تصفية المنتجات حسب التصنيف.
- تصفية المنتجات حسب توفر المخزون.
- رفع الصور والتحقق من حجمها ونوعها.
- استيراد المنتجات من CSV.
- تصدير قائمة المنتجات.
- دعم المنتجات ذات الخيارات المختلفة مثل اللون والحجم.

**ميزة مهمة:** عندما يصل المخزون إلى الحد الأدنى المحدد، يظهر تنبيه لصاحب المتجر.

## **الوحدة الثالثة: إدارة المخزون Inventory**

[Inventory Management System | Warehouse, Stock Tracking & Supply Chain Control - Payhip](https://images.openai.com/static-rsc-4/JzPR4YQtdpz4ffP0xbQKQpt9di5dAAiRgyFavqE61qp5gNlmTpNsXGp2cFs6i0_Im8TYyUsq4fl66heKyn5fa66bvfHy8S-C2bub2xsHIVUBPfhEB2UzQOXiRMv1gbIB69NKHzLBFLrbYIsjORL1hFlYBJh6vtRLEUwq668sLvc?purpose=inline)

لا يكفي أن نخزن كمية المنتج فقط، بل يجب تسجيل تاريخ كل تغيير.

أنواع حركات المخزون:

- Stock In: إدخال مخزون جديد.
- Stock Out: إخراج مخزون.
- Sale: خصم بسبب البيع.
- Return: إرجاع منتج.
- Adjustment: تصحيح الكمية.
- Damaged: تسجيل المنتجات التالفة.

كل حركة مخزون تسجل:

- المنتج.
- الكمية.
- نوع الحركة.
- الكمية السابقة.
- الكمية الجديدة.
- المستخدم الذي نفذ العملية.
- التاريخ والوقت.
- سبب التغيير.

**قاعدة مهمة:** لا تسمح بتغيير كمية المخزون مباشرة دون إنشاء سجل حركة مخزون.

هذا يساعد على معرفة أين ذهبت المنتجات، واكتشاف الأخطاء.

## **الوحدة الرابعة: إدارة الطلبات Orders**

[Order Status Board – E-commerce Admin Dashboard UI by Gulraiz Aslam on Dribbble](https://images.openai.com/static-rsc-4/aVIdcPgijP2KwKNSYwpR-oBKEvMYixaj_HxkJq9sY_wJAqlD0Cg1PTlZ_Nh8lyj1w5uDptu9kWeipXDuGcZTVb2VKSXBYtyUyc0ADobS19HWW8tIrM_VDEDYy1zfe08X5P8rjIrIq_5Sc9JrqAgtit1UrnjzIcJ9uJSIsjwJhL4?purpose=inline)

هذه من أهم وحدات المنتج.

كل طلب يحتوي على:

- رقم الطلب.
- اسم العميل.
- المنتجات والكميات.
- السعر لكل منتج.
- الخصم.
- تكلفة التوصيل.
- الضريبة إن وجدت.
- المجموع النهائي.
- طريقة الدفع.
- حالة الدفع.
- حالة الطلب.
- عنوان التوصيل.
- مصدر الطلب.
- ملاحظات.

مصادر الطلب:

- WhatsApp.
- Instagram.
- Facebook.
- Website.
- Walk-in.
- Other.

حالات الطلب:

1. New – طلب جديد.
2. Confirmed – تم التأكيد.
3. Preparing – قيد التجهيز.
4. Ready – جاهز للتسليم.
5. Shipped – تم الشحن.
6. Delivered – تم التسليم.
7. Cancelled – ملغي.
8. Returned – مرتجع.

الوظائف:

- إنشاء طلب يدوياً.
- تعديل الطلب.
- إضافة عدة منتجات.
- حساب المجموع تلقائياً.
- تحديث حالة الطلب.
- سجل زمني لتغييرات الحالة.
- البحث برقم الطلب أو اسم العميل.
- فلترة الطلبات حسب الحالة والتاريخ والمصدر.
- طباعة تفاصيل الطلب.
- إنشاء فاتورة من الطلب.

يجب تنفيذ إنشاء الطلب وخصم المخزون ضمن معاملة قاعدة بيانات واحدة (Database Transaction)، حتى لا يحدث طلب دون خصم صحيح للمخزون أو العكس.

**ملاحظة:** يجب تحديد سياسة واضحة لإعادة المخزون عند الإلغاء أو الإرجاع، وتجنب إعادة الكمية مرتين.

## **الوحدة الخامسة: إدارة العملاء CRM**

[SellMate — Ecommerce Management Dashboard by Ripon Pal 🔥 on Dribbble](https://images.openai.com/static-rsc-4/ZdbuvutAE2I0ZQ_bi_nuFS9zZXXFYGxiEb0ix2dDepVY9WIqYnZuDIqzzrLPElOuKaUmbTJqarQxaTh61Gxg29W-Ceut5Fr7WvgvLyLASSIDe9UuTKbBRhrEUEnXZgHqGFOdbbM0EVXvEQ9ErVNUAS17fPVIXaDEPClkmQpR2pw?purpose=inline)

بيانات العميل:

- الاسم الكامل.
- رقم الهاتف.
- البريد الإلكتروني اختياري.
- العنوان.
- المدينة.
- ملاحظات.
- تاريخ أول عملية شراء.
- عدد الطلبات.
- إجمالي المشتريات.

الوظائف:

1. إضافة عميل تلقائياً عند تسجيل طلب جديد.
2. اكتشاف العملاء المكررين حسب رقم الهاتف بعد توحيده.
3. عرض سجل مشتريات العميل.
4. عرض الطلبات السابقة.
5. معرفة العملاء الأكثر شراءً.
6. تصدير بيانات العملاء بصلاحيات مناسبة.
7. أرشفة العميل دون حذف سجل عملياته.

يجب عدم السماح لموظف متجر بالاطلاع على عملاء متجر آخر.

## **الوحدة السادسة: الفواتير Invoices**

[ERP Software UAE | Best ERP Software Dubai & Abu Dhabi](https://images.openai.com/static-rsc-4/ivubxTdN23isYWEPXQl4qWtZKgbNbyiiUJyYMVfPAuOv4guY6t9q5Zva9o4st88QkqH2DM8VQt3206c6-p5lnmLGrI7MkdCnx26Pk7lXOWaHLR1_mFgXwvUMa3Pqf11_Z8gDJ_LwOJtiHeq7SJw_w9wvXKK-2crJvLu5NTxDS7g?purpose=inline)

الوظائف:

- إنشاء فاتورة من الطلب.
- إنشاء فاتورة يدوية.
- رقم فاتورة تلقائي وفريد لكل متجر.
- دعم شعار المتجر وبياناته.
- دعم العربية والإنجليزية.
- دعم الضريبة والخصومات.
- تصدير PDF.
- طباعة الفاتورة.
- تسجيل المدفوع والمتبقي.
- حالات الفاتورة: مدفوعة، جزئية، غير مدفوعة، ملغاة.
- سجل تعديلات الفاتورة.

يجب عدم تعديل فاتورة نهائية بصمت؛ أي تصحيح مالي يجب أن يترك أثراً واضحاً، ويمكن استخدام إشعار دائن عند الحاجة.

## **الوحدة السابعة: المصروفات والأرباح**

هذه الوحدة ضرورية لكي لا تكون المنصة مجرد نظام لتسجيل المبيعات.

أنواع المصروفات:

- إيجار.
- رواتب.
- توصيل.
- تسويق وإعلانات.
- مشتريات.
- فواتير كهرباء وإنترنت.
- مصروفات أخرى.

كل مصروف يحتوي على:

- القيمة.
- التصنيف.
- التاريخ.
- الوصف.
- المرفق الاختياري.
- الموظف الذي سجله.

### **الحسابات المالية**

يجب التفريق بين:

- إجمالي المبيعات.
- صافي المبيعات بعد الخصومات والمرتجعات.
- تكلفة البضاعة المباعة.
- المصروفات التشغيلية.
- الربح الإجمالي.
- صافي الربح التقديري.

مثلاً:

| البيان                 | المبلغ |
| ---------------------- | ------ |
| صافي المبيعات          | 1,000$ |
| تكلفة المنتجات المباعة | 550$   |
| الربح الإجمالي         | 450$   |
| المصروفات التشغيلية    | 150$   |
| صافي الربح التقديري    | 300$   |

هذه الأرقام للتوضيح فقط. يجب أن تراعي الحسابات الضرائب، والمبالغ المستحقة، والمرتجعات، وتكلفة المخزون الفعلية. ولا يجوز اعتبار كل مبلغ مقبوض ربحاً.

## **الوحدة الثامنة: التقارير Reports**

[InRetail - Inventory SAAS Dashboard by Harsh Advani | UI UX Designer on Dribbble](https://images.openai.com/static-rsc-4/waZqMh70LiKNs9XZ8tsIwvZAJ0l57qtZ7556OvPTeJgut0i5lt0XoXwPSy4oYDohem_YcwZm-O3l-VeSmACzk9Eb2VJnqPZAFCCCRZlR81peNSfrQImIj25uYjdlbbgthZJvgPfYStALBci0lro7tVSzjn8hvV7QRj57iCmuXyw?purpose=inline)

[dribbble.com](https://dribbble.com/shots/27225264-InRetail-Inventory-SAAS-Dashboard?utm_source=chatgpt.com)

التقارير المطلوبة:

1. تقرير المبيعات اليومي والشهري والسنوي.
2. تقرير الأرباح.
3. تقرير المصروفات.
4. تقرير المنتجات الأكثر مبيعاً.
5. تقرير المنتجات الأقل مبيعاً.
6. تقرير المخزون.
7. تقرير المنتجات النافدة.
8. تقرير الطلبات الملغاة والمرتجعة.
9. تقرير العملاء الأكثر شراءً.
10. تقرير أداء الموظفين.

الوظائف:

- اختيار فترة زمنية.
- تصفية حسب المنتج والتصنيف.
- رسوم بيانية.
- تصدير PDF وCSV.
- طباعة التقارير.

## **الوحدة التاسعة: الإشعارات Notifications**

أنواع الإشعارات:

- طلب جديد.
- تغيير حالة طلب.
- انخفاض مخزون منتج.
- نفاد منتج.
- فاتورة غير مدفوعة.
- دعوة موظف.
- انتهاء الاشتراك.

نظام الإشعارات يتضمن:

- إشعارات داخل المنصة.
- تحديد الإشعار كمقروء.
- إعدادات لتفعيل أو تعطيل أنواع الإشعارات.
- بريد إلكتروني للأحداث المهمة.

أما إشعارات WhatsApp فتكون مرحلة لاحقة من خلال واجهة رسمية معتمدة، وليست محاكاة لإرسال الرسائل.

## **الوحدة العاشرة: الإعدادات**

لكل متجر إعداداته الخاصة:

- اسم المتجر.
- الشعار.
- بيانات التواصل.
- العملة.
- المنطقة الزمنية.
- اللغة.
- تنسيق التاريخ.
- إعدادات الضرائب.
- إعدادات الفواتير.
- إعدادات الطلبات.
- إعدادات المخزون.
- إدارة الموظفين والصلاحيات.

يجب أن يدعم النظام أكثر من عملة، لكن لا نجمع عملات مختلفة في تقرير واحد دون تحويل موثق بسعر صرف وتاريخ محددين.

# **4. نظام الاشتراكات SaaS Billing**

[Billing & Subscription page - CRM Dashboard  🧩 by Ali Husni ✨ for Enver Studio on Dribbble](https://images.openai.com/static-rsc-4/4qaEgIZ9gkyP0O6ADjNIFQLQ57lcpjqb_xALeXnhpfdDaZkUEPE6ACLqx8xfsnFXzWPZ8c3XZsI44vV70aZvlbopcGLAfQjoPSr3HOKIvsenkcS775sniRaLnyIUevJuktfVTn9Mu6Qe_q9qX6HTiGLQN--sJx8m7vAxhPHsR20?purpose=inline)

بما أننا نريد الربح من المنتج، يجب أن نبني نظام اشتراكات من البداية، حتى لو بدأنا بتفعيل الاشتراكات يدوياً.

الخطط المقترحة:

| الميزة             | Free   | Basic  | Pro         |
| ------------------ | ------ | ------ | ----------- |
| عدد المنتجات       | 30     | 300    | غير محدود\* |
| عدد الطلبات شهرياً | 30     | 500    | غير محدود\* |
| عدد الموظفين       | 1      | 3      | 10          |
| التقارير           | أساسية | متقدمة | متقدمة      |
| التصدير            | محدود  | نعم    | نعم         |
| الفواتير PDF       | نعم    | نعم    | نعم         |
| سجل المخزون        | محدود  | كامل   | كامل        |

\* الحدود الفعلية تخضع لسياسة استخدام عادلة وحدود تقنية معلنة.

أسعار تجريبية للدراسة:

- Free: مجاناً.
- Basic: 5$ شهرياً.
- Pro: 10$ شهرياً.

### **ما يجب برمجته**

- Subscription Model.
- Plans Management.
- Usage Tracking.
- Subscription Status.
- Trial Period.
- Renewal Date.
- Cancellation.
- Payment History.
- Billing Notifications.
- Feature Limits.

يجب أن يستطيع صاحب المنصة تغيير حدود الخطط دون تعديل الكود.

**الدفع:** نحتاج بوابة تدعم بلد العميل وطريقة الدفع المتاحة قانونياً. لا نفترض أن Stripe أو أي مزود آخر متاح لجميع البلدان. في البداية يمكن اعتماد اشتراك تجريبي مع تفعيل يدوي وإثبات دفع، مع عدم تخزين بيانات البطاقات البنكية على خوادمنا.

## **الوحدة الحادية عشرة: لوحة إدارة المنصة Super Admin**

هذه مختلفة عن لوحة إدارة المتجر.

يجب أن تستطيع أنت إدارة المنتج التجاري نفسه:

- مشاهدة المتاجر المسجلة.
- البحث عن متجر.
- إيقاف متجر أو إعادة تفعيله مع تسجيل السبب.
- إدارة المستخدمين.
- إدارة الاشتراكات.
- إدارة الخطط والأسعار.
- مشاهدة إحصائيات المنصة.
- مشاهدة عمليات الدفع.
- إدارة البلاغات وطلبات الدعم.
- إدارة الإعلانات والتنبيهات العامة.
- مراجعة سجل النشاطات الإدارية.

ويجب أن تكون صلاحيات Super Admin منفصلة تماماً عن صلاحيات مالك المتجر.

# **5. البنية التقنية الكاملة**

الآن ندخل في الجزء البرمجي الذي ستحتاجه فعلياً.

**Architecture – البنية العامة**

**React.js + TypeScript**

Frontend / PWA / RTL

HTTPS / REST API

**Node.js + Express.js**

Authentication · Business Logic · Authorization

**PostgreSQL**

Data storage

**Object Storage**

Images / Files

**Redis (Optional)**

Cache / Queues

**Email Service**

Transactional email

### **Frontend**

التقنيات:

- React.js.
- TypeScript.
- Vite.
- React Router.
- TanStack Query.
- React Hook Form.
- Zod.
- Tailwind CSS.
- مكتبة رسوم بيانية مثل Recharts.
- مكتبة جداول مناسبة.
- PWA باستخدام Service Worker.

ملاحظات:

- استخدام TypeScript لتقليل أخطاء الأنواع.
- فصل المكونات عن منطق الأعمال.
- إدارة حالة تسجيل الدخول بشكل آمن.
- حماية المسارات.
- دعم RTL بصورة صحيحة.
- واجهات متجاوبة.
- حالات Loading وEmpty وError.
- عدم وضع أسرار أو مفاتيح API في Frontend.

### **Backend**

التقنيات:

- Node.js.
- Express.js.
- TypeScript.
- Prisma ORM.
- PostgreSQL.
- Zod للتحقق من المدخلات.
- OpenAPI / Swagger لتوثيق API.
- Redis وBackground Jobs عند الحاجة.

أقترح Modular Monolith بدلاً من Microservices في البداية.

أي أن كل الوحدات داخل تطبيق Backend منظم، لكن كل وحدة لها حدود ومسؤوليات واضحة.

### **تنظيم المشروع**

```
matjarak/
│
├── client/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── dashboard/
│   │   │   ├── products/
│   │   │   ├── inventory/
│   │   │   ├── orders/
│   │   │   ├── customers/
│   │   │   ├── invoices/
│   │   │   ├── expenses/
│   │   │   ├── reports/
│   │   │   ├── notifications/
│   │   │   └── subscriptions/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── i18n/
│   │
│   └── public/
│
├── server/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── stores/
│   │   │   ├── products/
│   │   │   ├── inventory/
│   │   │   ├── orders/
│   │   │   ├── customers/
│   │   │   ├── invoices/
│   │   │   ├── expenses/
│   │   │   ├── reports/
│   │   │   ├── notifications/
│   │   │   ├── billing/
│   │   │   └── admin/
│   │   ├── middleware/
│   │   ├── config/
│   │   ├── database/
│   │   ├── jobs/
│   │   ├── utils/
│   │   └── app.ts
│   │
│   └── tests/
│
├── docs/
├── scripts/
├── .env.example
├── docker-compose.yml
└── README.md
```

هذا تنظيم مقترح، ويمكن تعديله بحسب حجم التنفيذ.

# **6. تصميم قاعدة البيانات Database Schema**

هذه أهم نقطة في المشروع. يجب تصميم العلاقات قبل بناء صفحات الواجهة.

أقترح الجداول التالية:

| الجدول                    | وظيفته                     |
| ------------------------- | -------------------------- |
| users                     | حسابات المستخدمين          |
| stores                    | المتاجر                    |
| store_members             | ربط المستخدمين بالمتاجر    |
| roles                     | الأدوار                    |
| permissions               | الصلاحيات                  |
| products                  | المنتجات                   |
| categories                | تصنيفات المنتجات           |
| product_variants          | أحجام وألوان المنتجات      |
| inventory_movements       | حركات المخزون              |
| customers                 | العملاء                    |
| orders                    | الطلبات                    |
| order_items               | تفاصيل المنتجات داخل الطلب |
| payments                  | عمليات الدفع               |
| invoices                  | الفواتير                   |
| invoice_items             | عناصر الفواتير             |
| expenses                  | المصروفات                  |
| notifications             | الإشعارات                  |
| plans                     | خطط الاشتراك               |
| subscriptions             | اشتراكات المتاجر           |
| usage_records             | استخدام المتاجر            |
| audit_logs                | سجل العمليات               |
| files                     | بيانات الملفات المرفوعة    |
| password_reset_tokens     | استعادة كلمة المرور        |
| email_verification_tokens | تأكيد البريد               |

### **العلاقات الرئيسية**

### **قواعد مهمة لقاعدة البيانات**

1. كل جدول تابع لمتجر يجب أن يحتوي على `store_id`.
2. استخدام UUID للمعرفات العامة.
3. استخدام Foreign Keys لضمان العلاقات.
4. إضافة Indexes للأعمدة كثيرة البحث.
5. منع تكرار SKU داخل المتجر نفسه.
6. استخدام Decimal أو وحدات نقدية صحيحة لتجنب أخطاء الأعداد العشرية في الأموال.
7. تخزين التواريخ بطريقة موحدة، وعرضها حسب المنطقة الزمنية للمتجر.
8. عدم حذف السجلات المالية وحركات المخزون نهائياً عند وجود تاريخ مرتبط بها.
9. استخدام Transactions في العمليات الحساسة.
10. إضافة Migrations لجميع تغييرات قاعدة البيانات.

**مهم جداً:** لا تجعل `store_id` الذي يرسله المتصفح مصدراً موثوقاً للصلاحية. يستخرج الخادم المتجر المسموح للمستخدم بالوصول إليه ويتحقق من العضوية في كل طلب.

# **7. REST API المطلوبة**

يجب بناء API منظمة ومُوثقة.

البادئة المقترحة:

```
/api/v1
```

### **Authentication**

```
POST   /auth/register
POST   /auth/login
POST   /auth/logout
POST   /auth/refresh
POST   /auth/forgot-password
POST   /auth/reset-password
POST   /auth/verify-email
GET    /auth/me
```

### **Stores**

```
POST   /stores
GET    /stores
GET    /stores/:storeId
PATCH  /stores/:storeId
GET    /stores/:storeId/members
POST   /stores/:storeId/invitations
```

### **Products**

```
GET    /products
POST   /products
GET    /products/:id
PATCH  /products/:id
DELETE /products/:id
POST   /products/import
GET    /products/export
```

### **Inventory**

```
GET    /inventory
GET    /inventory/movements
POST   /inventory/adjustments
GET    /inventory/low-stock
```

### **Orders**

```
GET    /orders
POST   /orders
GET    /orders/:id
PATCH  /orders/:id
POST   /orders/:id/status
POST   /orders/:id/cancel
POST   /orders/:id/return
```

### **Customers**

```
GET    /customers
POST   /customers
GET    /customers/:id
PATCH  /customers/:id
GET    /customers/:id/orders
```

### **Invoices**

```
GET    /invoices
POST   /invoices
GET    /invoices/:id
GET    /invoices/:id/pdf
POST   /invoices/:id/payments
```

### **Reports**

```
GET    /reports/sales
GET    /reports/profits
GET    /reports/expenses
GET    /reports/products
GET    /reports/inventory
GET    /reports/customers
```

### **Billing**

```
GET    /billing/plans
GET    /billing/subscription
POST   /billing/checkout
POST   /billing/cancel
GET    /billing/history
POST   /billing/webhooks/:provider
```

يجب التحقق من توقيع Webhooks، وعدم الثقة بأي إشعار دفع قادم من المتصفح.

هذه المسارات هي خريطة مبدئية؛ يجب توثيق المدخلات والمخرجات وأكواد الأخطاء وحدود الصلاحيات لكل مسار.

# **8. الأمان والحماية Security**

هذا القسم لا يمكن التهاون فيه، خصوصاً أننا نتعامل مع بيانات تجارية وعملاء.

المطلوب:

- Password Hashing باستخدام Argon2id أو إعداد آمن مكافئ.
- HTTPS إجباري.
- حماية CSRF عند استخدام Cookies.
- حماية XSS.
- SQL Injection Prevention.
- Rate Limiting.
- CORS مضبوط على النطاقات المسموحة.
- Secure HTTP Headers.
- Session Management.
- حماية استعادة كلمة المرور.
- التحقق من البريد الإلكتروني.
- تحديد محاولات تسجيل الدخول.
- التحقق من أنواع الملفات المرفوعة.
- تحديد أحجام الملفات.
- عدم كشف الأخطاء الداخلية أو Stack Traces للمستخدم.
- تسجيل العمليات الإدارية الحساسة.
- عدم تسجيل كلمات المرور أو Tokens في Logs.
- فصل بيانات المتاجر.
- حماية مسارات Super Admin.
- نسخ احتياطية مشفرة.
- اختبار استعادة النسخ الاحتياطية.

وأريد الالتزام بمرجع OWASP ASVS وOWASP Top 10، مع مراجعة إعدادات الإنتاج قبل النشر.

# **9. العمل دون اتصال Offline Support**

ميزة مهمة للمتاجر التي تعاني من ضعف الإنترنت.

لكن يجب ألا نعد بأن كل وظائف النظام ستعمل دون إنترنت.

التصميم المقترح:

- تحميل ملفات التطبيق مسبقاً عبر PWA.
- عرض آخر البيانات التي تم تحميلها.
- حفظ بعض المسودات محلياً.
- إنشاء قائمة عمليات معلقة للمزامنة.
- استخدام UUID وIdempotency Keys لمنع تكرار العمليات.
- إظهار حالة المزامنة.
- التعامل مع تعارض التعديلات.
- عدم اعتبار الطلب مسجلاً نهائياً قبل تأكيد الخادم.

في النسخة الأولى، نجعل القراءة والمسودات متاحة قدر الإمكان دون إنترنت، ونؤجل مزامنة عمليات البيع المعقدة إلى أن نختبرها جيداً.

# **10. الاختبارات Testing**

لا أريد أن نصل إلى مرحلة النشر ونكتشف أن النظام يخصم المخزون مرتين أو يسمح لمتجر بالاطلاع على بيانات متجر آخر.

| نوع الاختبار    | الأداة المقترحة       |
| --------------- | --------------------- |
| Unit Testing    | Vitest                |
| API Integration | Supertest             |
| Frontend        | React Testing Library |
| E2E             | Playwright            |
| Security        | OWASP ZAP             |
| Load Testing    | k6                    |

### **سيناريوهات يجب أن تنجح قبل النشر**

- تسجيل مستخدم جديد.
- إنشاء متجر.
- إضافة موظف وتحديد صلاحياته.
- إضافة منتج.
- تسجيل طلب وخصم المخزون.
- إلغاء الطلب واستعادة المخزون مرة واحدة.
- إرجاع طلب جزئي.
- تسجيل دفعة جزئية.
- إصدار فاتورة.
- حساب الأرباح.
- منع المستخدم من الوصول إلى متجر آخر.
- منع موظف المبيعات من تعديل المخزون إذا لم تكن لديه الصلاحية.
- التعامل مع طلبين متزامنين على آخر قطعة من منتج.
- التعامل مع فشل الاتصال أثناء إنشاء الطلب.
- منع تكرار Webhook للدفع.
- استعادة نسخة احتياطية بنجاح.

يجب أن تكون لدينا اختبارات فعلية لهذه الحالات، وليس مجرد اختبار أن الصفحة تفتح.

# **11. التصميم وتجربة المستخدم UI/UX**

أريد أن يكون متجرَك منتجاً تستطيع عرضه أمام عميل ويشعر أنه يستخدم نظاماً تجارياً حقيقياً.

[MOHSSILH](https://images.openai.com/static-rsc-4/eGKOQPpyZ8qLpMXeLYNFyXzsKlAhtj5gt4y4F6DKbSbXx9mit2e8yrPDRw4De6JWKVnzRkwT2d9U5epzrihrIQoTQpQIaFMDF3tPN1haopeaA-dJHDOKJ1U6z64R-63OsJINPi222I-obIKIqO5L14oWeLDEUF9rhxbNVsFxkEk?purpose=inline)

[Inventix Mobile App - SaaS Warehouse Dashboard by Muhammad Rifqi for Agensip - Startup MVP Design Partner on Dribbble](https://images.openai.com/static-rsc-4/mM7jL0RoNl8UQ9LqkgvHkuwO53Hr1ChzlAFE3YnJ4a-EXqoQZ-OVzF9xu9p5jNd3PF53uokajwtebf6IqCVEBt5j_e75F6LgCuu0o8IbLeOORjDjE9g37YxNns7zt09iWYY5AZFS17PKalJI4jD-gQATFzmyGD1fXs8erKzuFuo?purpose=inline)

[省力化補助金を活用したシステム構築 | 株式会社UHD](https://images.openai.com/static-rsc-4/c5mjR9kFbKESalX8XEYjnhDAcjQQ3UPv-0zTGR2rA5kk-ImQSi10kV9G4Xgagfvu8Djn_RDRh5yXkwHjaAxMGveKgBEKrgKlGix0HzE7_gu-ePl6Nm55GUoUM_bytXWXgTAhZflQyKxADPOVjz9ETPsWulk4wGLB97BF3C0IMoY?purpose=inline)

14

### **الهوية البصرية**

أقترح:

- اللون الأساسي: كحلي داكن.
- اللون الثانوي: أخضر تركوازي.
- الخلفية: أبيض مائل للرمادي.
- الخط العربي: IBM Plex Sans Arabic أو Tajawal.
- الأيقونات: Lucide Icons.

### **الصفحات المطلوبة**

**الصفحات العامة:**

1. Landing Page.
2. Features.
3. Pricing.
4. About.
5. Contact.
6. FAQ.
7. Login.
8. Register.
9. Privacy Policy.
10. Terms of Service.

**داخل النظام:**

1. Dashboard.
2. Products.
3. Categories.
4. Inventory.
5. Orders.
6. Customers.
7. Invoices.
8. Expenses.
9. Reports.
10. Employees.
11. Notifications.
12. Subscription.
13. Settings.

**لوحة الإدارة:**

- Admin Dashboard.
- Stores.
- Users.
- Plans.
- Subscriptions.
- Payments.
- Support.

يجب أن تكون جميع الصفحات قابلة للاستخدام على الهاتف، وليس مجرد تصغير نسخة الكمبيوتر.

# **12. النشر والاستضافة Deployment**

أقترح بنية نشر عملية كبداية:

| الجزء          | الخيار المقترح                   |
| -------------- | -------------------------------- |
| Frontend       | Cloudflare Pages أو Vercel       |
| Backend        | Render أو Railway أو VPS         |
| Database       | PostgreSQL مُدارة                |
| Images         | Cloudflare R2 أو تخزين S3 متوافق |
| Domain         | نطاق خاص                         |
| Email          | مزود Transactional Email         |
| Monitoring     | Sentry                           |
| Analytics      | Plausible أو بديل مناسب          |
| Source Control | GitHub                           |

هذه خيارات وليست التزاماً بمزود معين؛ يجب مقارنة التكلفة والقيود ومكان استضافة البيانات قبل الاختيار.

### **متطلبات النشر**

- Domain وDNS.
- شهادة SSL.
- إعداد Environment Variables.
- Production Database.
- Database Migrations.
- نسخ احتياطي تلقائي.
- اختبار استعادة النسخة الاحتياطية.
- CI/CD باستخدام GitHub Actions.
- مراقبة أخطاء Frontend وBackend.
- مراقبة صحة الخادم.
- تنبيهات عند فشل العمليات المهمة.
- إعداد سياسات الاحتفاظ بالبيانات.
- فصل بيئة Development عن Staging وProduction.

### **SEO والتسويق**

الموقع العام يجب أن يحتوي على:

- Meta Title وDescription.
- Open Graph.
- Sitemap.xml.
- Robots.txt.
- صفحات تسعير ومزايا واضحة.
- صور محسنة.
- سرعة تحميل جيدة.
- Schema Markup المناسب.
- Google Search Console.
- تحليلات الزيارات مع احترام الخصوصية.

ملاحظة: لوحة التحكم نفسها لا نحتاج أن تظهر في نتائج محركات البحث؛ الأهم صفحات التعريف والتسويق.

# **13. المتطلبات القانونية والتجارية**

قبل استقبال عملاء يدفعون:

- سياسة خصوصية واضحة.
- شروط استخدام.
- سياسة إلغاء واسترداد.
- سياسة حذف الحساب والبيانات.
- تحديد مسؤولية حماية البيانات.
- آلية طلب نسخة من بيانات العميل.
- اتفاقيات مناسبة مع مزودي الخدمات.
- توضيح مكان تخزين البيانات.
- التحقق من الالتزامات الضريبية والتجارية في البلد الذي ستعمل منه وتبيع فيه.

لا تخزن بيانات بطاقات الدفع بنفسك.

# **14. مراحل التنفيذ**

لا أنصحك بمحاولة بناء كل شيء دفعة واحدة. سنبني النظام وفق مراحل، لكن المواصفات النهائية تشمل جميع الوحدات السابقة.

## **خطة التنفيذ**

1. **المرحلة الأولى – تأسيس المشروع**

   أساسية
   - إعداد React وNode.js.
   - إعداد PostgreSQL وPrisma.
   - تصميم قاعدة البيانات.
   - نظام الحسابات وتسجيل الدخول.
   - Multi-Tenant Architecture.
   - الصلاحيات.
2. **المرحلة الثانية – العمليات التجارية**
   - المنتجات والتصنيفات.
   - المخزون وحركاته.
   - العملاء.
   - الطلبات.
   - الفواتير.
3. **المرحلة الثالثة – الإدارة المالية**
   - المصروفات.
   - المدفوعات.
   - الأرباح.
   - التقارير.
   - تصدير البيانات.
4. **المرحلة الرابعة – النظام التجاري SaaS**
   - الاشتراكات.
   - الخطط والحدود.
   - لوحة الإدارة.
   - الإشعارات.
   - إدارة الموظفين.
5. **المرحلة الخامسة – الجودة**
   - الاختبارات.
   - مراجعة الأمان.
   - تحسين الأداء.
   - تحسين تجربة الموبايل.
   - النسخ الاحتياطي.
6. **المرحلة السادسة – الإطلاق**
   - شراء النطاق.
   - النشر.
   - إعداد SEO.
   - إعداد صفحات التسويق.
   - اختبار العملاء الأوائل.
   - إطلاق النسخة العامة.

تقديري الأولي لمشروع بهذا الحجم هو عدة أسابيع إلى بضعة أشهر من العمل الجاد، وليس 7 أيام. ويتوقف ذلك على ساعات العمل والخبرة والتكاملات المطلوبة.

# **15. متى نعتبر المشروع جاهزاً؟**

هذه قائمة القبول النهائية:

**قائمة جاهزية متجرَك**

# **0/24**

**الأساسيات**

تسجيل حساب وتسجيل دخول واستعادة كلمة المرور

إنشاء متجر وربط المستخدم به

نظام صلاحيات حقيقي

عزل بيانات المتاجر

**العمليات**

إدارة المنتجات والتصنيفات

إدارة المخزون وحركاته

إدارة الطلبات وتغيير حالاتها

إدارة العملاء

إصدار الفواتير وPDF

تسجيل المدفوعات والمصروفات

تقارير المبيعات والأرباح

**المنتج التجاري**

إدارة الاشتراكات والخطط

لوحة Super Admin

واجهة عربية وإنجليزية

تصميم متجاوب وPWA

إعدادات المتجر والعملات

**الإطلاق**

اختبارات Unit وIntegration وE2E

مراجعة الأمان والصلاحيات

نسخ احتياطي واختبار الاستعادة

نشر Production وربط النطاق

سياسة الخصوصية وشروط الاستخدام

مراقبة الأخطاء والأداء

صفحة تسويقية ومعرض صور وفيديو

تجربة النظام من حساب عميل جديد

إعادة تعيين القائمة

# **16. كيف سنبيع المنتج؟**

لا يكفي نشره وانتظار العملاء.

أريد أن يكون لدينا موقع تسويقي منفصل عن لوحة التحكم، وفيه:

- فيديو قصير يشرح النظام.
- صور حقيقية من لوحة التحكم.
- تجربة Demo تفاعلية ببيانات وهمية واضحة.
- صفحة أسعار.
- زر إنشاء حساب مجاني.
- صفحة توضح المزايا.
- مقالات تعليمية عن إدارة المخزون والطلبات.
- وسيلة للتواصل والدعم.

قنوات التسويق التي أقترح اختبارها:

1. مجموعات أصحاب المتاجر على Facebook.
2. مجموعات التجار على WhatsApp وTelegram.
3. فيديوهات قصيرة تعرض مشكلة وحلها.
4. التواصل المباشر مع المتاجر الصغيرة.
5. تجربة مجانية لعدد محدود من المتاجر.
6. برنامج إحالة يمنح العملاء مزايا عند جلب عملاء جدد.

والأهم: لا نعلن عن ميزات غير منفذة، ولا نستخدم شهادات عملاء وهمية.

# **17. التقنيات والمراجع الرسمية**

هذه مراجع أريد أن نعتمد عليها أثناء التطوير:

- [React Documentation](https://react.dev/?utm_source=chatgpt.com)
- [Node.js Documentation](https://nodejs.org/docs/latest/api/?utm_source=chatgpt.com)
- [Express.js](https://expressjs.com/?utm_source=chatgpt.com)
- [PostgreSQL](https://www.postgresql.org/docs/?utm_source=chatgpt.com)
- [Prisma](https://www.prisma.io/docs?utm_source=chatgpt.com)
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/?utm_source=chatgpt.com)
- [Playwright](https://playwright.dev/?utm_source=chatgpt.com)
- [PWA Development](https://web.dev/learn/pwa/?utm_source=chatgpt.com)

# **18. توجيهي الأخير قبل أن تبدأ**

عندي ثلاثة قرارات أريد أن نعتمدها:

**أولاً:** نبني المنتج باستخدام React وNode.js وPostgreSQL، ولا نستخدم بيانات تجريبية في النظام الفعلي.

**ثانياً:** نبني بنية Multi-Tenant من البداية، لأننا نريد بيع اشتراكات لمتاجر كثيرة، وليس إنشاء نسخة مستقلة لكل عميل.

**ثالثاً:** لا نبدأ بالتكامل مع واتساب أو بوابات الدفع قبل أن تصبح عمليات الطلبات والمخزون والفواتير موثوقة.

وأريد أن أوضح شيئاً: هذه وثيقة مواصفات شاملة، وليست ضماناً أن المنتج أصبح آمناً أو جاهزاً للبيع بمجرد تنفيذ الصفحات. الجاهزية تأتي من تنفيذ الوظائف واختبارها ومراجعتها فعلياً.

## **بقي قرار تقني واحد قبل كتابة أول سطر كود**

هل تريد أن نعتمد هذه البنية؟

**اختيار البنية البرمجية**

**React + Node.js + Express + PostgreSQL**

اختياري المفضل لهذا المشروع، مرن وقابل للتوسع.

Next.js + Node.js + PostgreSQL

أريد مقارنة تقنية أعمق قبل الاختيار.

**مكان الاستضافة**

Cloud Hosting – استضافة سحابية.

VPS – سيرفر خاص.

نختار بعد حساب التكاليف.

اعتماد البنية التقنية

هدفي أن يكون عندك منتج تضع رابطه في معرض أعمالك، ويستطيع صاحب متجر التسجيل واستخدامه فعلياً، وليس مجرد لوحة تحكم جميلة في صورة.