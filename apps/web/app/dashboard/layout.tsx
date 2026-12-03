import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { getDashboardContext, getStoreOverview } from "@/lib/context";
import { UnauthorizedError } from "@/lib/api";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  let context;
  try {
    context = await getDashboardContext();
  } catch (error) {
    if (error instanceof UnauthorizedError) redirect("/login?expired=1");
    throw error;
  }

  const { membership, memberships, user } = context;
  if (!membership) redirect("/onboarding");

  let overview;
  try {
    overview = await getStoreOverview(membership.storeId);
  } catch (error) {
    if (error instanceof UnauthorizedError) redirect("/login?expired=1");
    throw error;
  }

  const setupValues = Object.values(overview.setup);
  const setupDone = setupValues.filter(Boolean).length;

  return (
    <DashboardShell
      user={{ fullName: user.fullName, email: user.email, platformRole: user.platformRole }}
      storeName={membership.store.name}
      storeRole={membership.role}
      memberships={memberships.map((item) => ({ id: item.storeId, name: item.store.name }))}
      verified={user.emailVerifiedAt !== null}
      setupDone={setupDone}
      setupTotal={setupValues.length}
    >
      {children}
    </DashboardShell>
  );
}