export const PERMISSIONS = [
  "dashboard.view",
  "products.view",
  "products.manage",
  "inventory.view",
  "inventory.manage",
  "orders.view",
  "orders.manage",
  "customers.view",
  "customers.manage",
  "invoices.view",
  "invoices.manage",
  "expenses.view",
  "expenses.manage",
  "reports.view",
  "reports.export",
  "settings.view",
  "settings.manage",
  "members.view",
  "members.invite",
  "members.manage",
  "billing.view",
  "billing.manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const STORE_ROLES = ["owner", "manager", "sales", "inventory", "accountant"] as const;
export type StoreRole = (typeof STORE_ROLES)[number];
export type InvitableRole = Exclude<StoreRole, "owner">;

export const ROLE_LABELS_AR: Record<StoreRole, string> = {
  owner: "صاحب المتجر",
  manager: "مدير المتجر",
  sales: "موظف مبيعات",
  inventory: "موظف مخزون",
  accountant: "محاسب",
};

export const ROLE_DESCRIPTIONS_AR: Record<StoreRole, string> = {
  owner: "تحكم كامل بالمتجر والفوترة والموظفين",
  manager: "إدارة العمليات اليومية والموظفين والإعدادات",
  sales: "العملاء والطلبات والمبيعات",
  inventory: "المنتجات والمخزون",
  accountant: "الفواتير والمصروفات والتقارير",
};

const DASHBOARD: Permission[] = ["dashboard.view", "settings.view"];
const OPERATIONS: Permission[] = [
  "products.view",
  "products.manage",
  "inventory.view",
  "inventory.manage",
  "orders.view",
  "orders.manage",
  "customers.view",
  "customers.manage",
  "invoices.view",
  "invoices.manage",
];

export const ROLE_PERMISSIONS: Record<StoreRole, readonly Permission[]> = {
  owner: PERMISSIONS,
  manager: [
    ...DASHBOARD,
    ...OPERATIONS,
    "expenses.view",
    "reports.view",
    "members.view",
    "members.invite",
    "members.manage",
    "billing.view",
  ],
  sales: [
    "dashboard.view",
    "settings.view",
    "products.view",
    "orders.view",
    "orders.manage",
    "customers.view",
    "customers.manage",
    "invoices.view",
  ],
  inventory: [
    "dashboard.view",
    "settings.view",
    "products.view",
    "products.manage",
    "inventory.view",
    "inventory.manage",
  ],
  accountant: [
    "dashboard.view",
    "settings.view",
    "orders.view",
    "customers.view",
    "invoices.view",
    "invoices.manage",
    "expenses.view",
    "expenses.manage",
    "reports.view",
    "reports.export",
    "billing.view",
  ],
};

export function isPermission(value: string): value is Permission {
  return (PERMISSIONS as readonly string[]).includes(value);
}

export function isStoreRole(value: string): value is StoreRole {
  return (STORE_ROLES as readonly string[]).includes(value);
}

export function effectivePermissions(
  role: StoreRole,
  granted: readonly string[] | null | undefined,
): Permission[] {
  if (role === "owner") return [...PERMISSIONS];
  const result = new Set<Permission>(ROLE_PERMISSIONS[role]);
  for (const item of granted ?? []) {
    if (isPermission(item)) result.add(item);
  }
  return [...result];
}

export function hasPermission(
  role: StoreRole,
  granted: readonly string[] | null | undefined,
  required: Permission,
): boolean {
  if (role === "owner") return true;
  return effectivePermissions(role, granted).includes(required);
}

export const PERMISSION_LABELS_AR: Record<Permission, string> = {
  "dashboard.view": "عرض لوحة التحكم",
  "products.view": "عرض المنتجات",
  "products.manage": "إدارة المنتجات",
  "inventory.view": "عرض المخزون",
  "inventory.manage": "إدارة المخزون",
  "orders.view": "عرض الطلبات",
  "orders.manage": "إدارة الطلبات",
  "customers.view": "عرض العملاء",
  "customers.manage": "إدارة العملاء",
  "invoices.view": "عرض الفواتير",
  "invoices.manage": "إدارة الفواتير",
  "expenses.view": "عرض المصروفات",
  "expenses.manage": "إدارة المصروفات",
  "reports.view": "عرض التقارير",
  "reports.export": "تصدير التقارير",
  "settings.view": "عرض الإعدادات",
  "settings.manage": "إدارة إعدادات المتجر",
  "members.view": "عرض الموظفين",
  "members.invite": "دعوة موظفين",
  "members.manage": "إدارة صلاحيات الموظفين",
  "billing.view": "عرض الاشتراك",
  "billing.manage": "إدارة الاشتراك",
};

export const PERMISSION_GROUPS_AR: { key: string; label: string; permissions: Permission[] }[] = [
  {
    key: "sales",
    label: "المبيعات والطلبات",
    permissions: ["orders.view", "orders.manage", "customers.view", "customers.manage"],
  },
  {
    key: "catalog",
    label: "المنتجات والمخزون",
    permissions: ["products.view", "products.manage", "inventory.view", "inventory.manage"],
  },
  {
    key: "finance",
    label: "الفواتير والمالية",
    permissions: [
      "invoices.view",
      "invoices.manage",
      "expenses.view",
      "expenses.manage",
      "reports.view",
      "reports.export",
      "billing.view",
    ],
  },
  {
    key: "admin",
    label: "الإدارة",
    permissions: ["settings.view", "settings.manage", "members.view", "members.invite", "members.manage"],
  },
];