import { z } from "zod";
import { PERMISSIONS, STORE_ROLES } from "./permissions";

const AR = {
  email: "أدخل بريداً إلكترونياً صالحاً",
  password: "كلمة المرور يجب أن تكون 10 محارف على الأقل وتحتوي حرفاً ورقماً",
  name: "الاسم قصير جداً",
  required: "هذا الحقل مطلوب",
  token: "الرابط غير صالح",
};

export const emailSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim().toLowerCase() : value),
  z.email({ message: AR.email }).max(254, { message: "البريد الإلكتروني طويل جداً" }),
);

export const passwordSchema = z
  .string({ message: AR.required })
  .min(10, { message: AR.password })
  .max(128, { message: "كلمة المرور طويلة جداً" })
  .regex(/[A-Za-z\u0600-\u06FF]/, { message: AR.password })
  .regex(/[0-9]/, { message: AR.password });

export const tokenSchema = z
  .string({ message: AR.token })
  .min(20, { message: AR.token })
  .max(200, { message: AR.token });

export const fullNameSchema = z
  .string({ message: AR.required })
  .trim()
  .min(2, { message: AR.name })
  .max(80, { message: "الاسم طويل جداً" });

export const registerSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  password: passwordSchema,
  acceptTerms: z.literal(true, { message: "يجب الموافقة على الشروط وسياسة الخصوصية" }),
  locale: z.enum(["ar", "en"]).default("ar"),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ message: AR.required }).min(1, { message: AR.required }).max(128),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: tokenSchema,
  password: passwordSchema,
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const verifyEmailSchema = z.object({ token: tokenSchema });
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export const CURRENCIES = [
  { code: "SYP", labelAr: "ليرة سورية" },
  { code: "SAR", labelAr: "ريال سعودي" },
  { code: "AED", labelAr: "درهم إماراتي" },
  { code: "USD", labelAr: "دولار أمريكي" },
  { code: "EUR", labelAr: "يورو" },
  { code: "EGP", labelAr: "جنيه مصري" },
  { code: "JOD", labelAr: "دينار أردني" },
  { code: "IQD", labelAr: "دينار عراقي" },
  { code: "KWD", labelAr: "دينار كويتي" },
  { code: "QAR", labelAr: "ريال قطري" },
  { code: "OMR", labelAr: "ريال عماني" },
  { code: "BHD", labelAr: "دينار بحريني" },
  { code: "MAD", labelAr: "درهم مغربي" },
  { code: "DZD", labelAr: "دينار جزائري" },
  { code: "TND", labelAr: "دينار تونسي" },
  { code: "LYD", labelAr: "دينار ليبي" },
  { code: "LBP", labelAr: "ليرة لبنانية" },
  { code: "TRY", labelAr: "ليرة تركية" },
] as const;
export type CurrencyCode = (typeof CURRENCIES)[number]["code"];
const currencyCodes = CURRENCIES.map((c) => c.code) as [CurrencyCode, ...CurrencyCode[]];

export const TIMEZONES = [
  "Asia/Damascus",
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Amman",
  "Asia/Baghdad",
  "Asia/Beirut",
  "Asia/Kuwait",
  "Asia/Qatar",
  "Africa/Cairo",
  "Africa/Casablanca",
  "Africa/Tunis",
  "Africa/Algiers",
  "Africa/Tripoli",
  "Europe/Istanbul",
  "UTC",
] as const;

export const storeCreateSchema = z.object({
  name: z.string({ message: AR.required }).trim().min(2, { message: "اسم المتجر قصير جداً" }).max(80),
  currency: z.enum(currencyCodes).default("SYP"),
  timezone: z.enum(TIMEZONES).default("Asia/Damascus"),
});
export type StoreCreateInput = z.infer<typeof storeCreateSchema>;

export const storeUpdateSchema = z
  .object({
    name: z.string().trim().min(2, { message: "اسم المتجر قصير جداً" }).max(80).optional(),
    currency: z.enum(currencyCodes).optional(),
    timezone: z.enum(TIMEZONES).optional(),
    phone: z.string().trim().max(30, { message: "رقم الهاتف طويل جداً" }).nullable().optional(),
    address: z.string().trim().max(200, { message: "العنوان طويل جداً" }).nullable().optional(),
    invoicePrefix: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{1,8}$/, { message: "استخدم حتى 8 أحرف إنجليزية أو أرقام" })
      .optional(),
    lowStockThreshold: z.number().int().min(0).max(100000).optional(),
    language: z.enum(["ar", "en"]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "لا توجد تغييرات" });
export type StoreUpdateInput = z.infer<typeof storeUpdateSchema>;

export const invitableRoles = STORE_ROLES.filter((role) => role !== "owner") as [
  Exclude<(typeof STORE_ROLES)[number], "owner">,
  ...Exclude<(typeof STORE_ROLES)[number], "owner">[],
];

export const invitationCreateSchema = z.object({
  email: emailSchema,
  role: z.enum(invitableRoles),
  permissions: z.array(z.enum(PERMISSIONS)).max(PERMISSIONS.length).default([]),
});
export type InvitationCreateInput = z.infer<typeof invitationCreateSchema>;

export const invitationAcceptSchema = z.object({ token: tokenSchema });
export type InvitationAcceptInput = z.infer<typeof invitationAcceptSchema>;

export const memberUpdateSchema = z
  .object({
    role: z.enum(invitableRoles).optional(),
    permissions: z.array(z.enum(PERMISSIONS)).max(PERMISSIONS.length).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "لا توجد تغييرات" });
export type MemberUpdateInput = z.infer<typeof memberUpdateSchema>;

export const storeSwitchSchema = z.object({ storeId: z.uuid({ message: "متجر غير صالح" }) });

export const categoryCreateSchema = z.object({
  name: z
    .string({ message: AR.required })
    .trim()
    .min(1, { message: "اسم التصنيف مطلوب" })
    .max(80, { message: "اسم التصنيف طويل جداً" }),
  parentId: z.uuid({ message: "التصنيف الأب غير صالح" }).nullable().optional(),
});
export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>;

export const categoryUpdateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { message: "اسم التصنيف مطلوب" })
      .max(80, { message: "اسم التصنيف طويل جداً" })
      .optional(),
    parentId: z.uuid({ message: "التصنيف الأب غير صالح" }).nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: "لا توجد تغييرات" });
export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>;

export const categoryReorderSchema = z
  .object({
    parentId: z.uuid({ message: "التصنيف الأب غير صالح" }).nullable().optional(),
    categoryIds: z.array(z.uuid({ message: "معرف تصنيف غير صالح" })).min(1, { message: "اختر تصنيفاً واحداً على الأقل" }),
  })
  .superRefine((value, context) => {
    if (new Set(value.categoryIds).size !== value.categoryIds.length) {
      context.addIssue({
        code: "custom",
        path: ["categoryIds"],
        message: "لا يمكن تكرار التصنيف في قائمة الترتيب",
      });
    }
  });
export type CategoryReorderInput = z.infer<typeof categoryReorderSchema>;