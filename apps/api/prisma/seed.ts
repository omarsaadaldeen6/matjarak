import { PrismaClient } from "@prisma/client";
import { Algorithm, hash } from "@node-rs/argon2";
import {
  PERMISSIONS,
  PERMISSION_GROUPS_AR,
  PERMISSION_LABELS_AR,
  PLANS,
  ROLE_DESCRIPTIONS_AR,
  ROLE_LABELS_AR,
  ROLE_PERMISSIONS,
  STORE_ROLES,
  type Permission,
} from "@matjarak/shared";

const prisma = new PrismaClient({
  datasourceUrl: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
});

function groupFor(permission: Permission): string {
  return PERMISSION_GROUPS_AR.find((group) => group.permissions.includes(permission))?.label ?? "عام";
}

async function seedRbac(): Promise<void> {
  for (const code of STORE_ROLES) {
    await prisma.role.upsert({
      where: { code },
      create: {
        code,
        nameAr: ROLE_LABELS_AR[code],
        descriptionAr: ROLE_DESCRIPTIONS_AR[code],
      },
      update: {
        nameAr: ROLE_LABELS_AR[code],
        descriptionAr: ROLE_DESCRIPTIONS_AR[code],
      },
    });
  }

  for (const code of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code },
      create: { code, nameAr: PERMISSION_LABELS_AR[code], groupAr: groupFor(code) },
      update: { nameAr: PERMISSION_LABELS_AR[code], groupAr: groupFor(code) },
    });
  }

  for (const role of STORE_ROLES) {
    const codes = ROLE_PERMISSIONS[role];
    await prisma.rolePermission.createMany({
      data: codes.map((permissionCode) => ({ roleCode: role, permissionCode })),
      skipDuplicates: true,
    });
  }

  console.log(`RBAC seeded: ${STORE_ROLES.length} roles, ${PERMISSIONS.length} permissions`);
}

async function seedPlans(): Promise<void> {
  for (const plan of PLANS) {
    await prisma.plan.upsert({
      where: { code: plan.code },
      create: {
        code: plan.code,
        nameAr: plan.nameAr,
        priceMonthly: plan.priceMonthly,
        limits: plan.limits,
        features: { reports: plan.limits.reports, export: plan.limits.export },
        sortOrder: plan.sortOrder,
      },
      update: {
        nameAr: plan.nameAr,
        priceMonthly: plan.priceMonthly,
        limits: plan.limits,
        features: { reports: plan.limits.reports, export: plan.limits.export },
        sortOrder: plan.sortOrder,
      },
    });
  }
  console.log(`Plans seeded: ${PLANS.map((plan) => plan.code).join(", ")}`);
}

async function seedSuperAdmin(): Promise<void> {
  const email = process.env.SEED_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_SUPER_ADMIN_PASSWORD;
  const fullName = process.env.SEED_SUPER_ADMIN_NAME?.trim() || "مدير المنصة";

  if (!email || !password) {
    console.log("Super admin seed skipped (SEED_SUPER_ADMIN_* not set)");
    return;
  }
  if (password.length < 10) {
    throw new Error("SEED_SUPER_ADMIN_PASSWORD must be at least 10 characters");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        platformRole: "SUPER_ADMIN",
        emailVerifiedAt: existing.emailVerifiedAt ?? new Date(),
      },
    });
    console.log(`Super admin already exists: ${email}`);
    return;
  }

  const passwordHash = await hash(password, {
    algorithm: Algorithm.Argon2id,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
    outputLen: 32,
  });

  await prisma.user.create({
    data: {
      email,
      fullName,
      passwordHash,
      platformRole: "SUPER_ADMIN",
      emailVerifiedAt: new Date(),
      locale: "ar",
    },
  });
  console.log(`Super admin created: ${email}`);
}

async function main(): Promise<void> {
  await seedRbac();
  await seedPlans();
  await seedSuperAdmin();
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });