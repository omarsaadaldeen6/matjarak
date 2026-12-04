import Link from "next/link";
import type { Metadata } from "next";
import { hasPermission, type CategoryDto } from "@matjarak/shared";
import { CategoryManager } from "@/components/forms/category-manager";
import { Alert, EmptyState } from "@/components/ui";
import { apiFetch, actionError } from "@/lib/api";
import { getDashboardContext } from "@/lib/context";

export const metadata: Metadata = { title: "التصنيفات" };

export default async function CategoriesPage() {
  const { membership } = await getDashboardContext();
  if (!membership) return null;

  const canView = hasPermission(membership.role, membership.grants, "products.view");
  const canManage = hasPermission(membership.role, membership.grants, "products.manage");
  if (!canView) {
    return (
      <>
        <div className="page-head">
          <div>
            <h1>التصنيفات</h1>
            <p>تنظيم منتجات المتجر في تصنيفات رئيسية وفرعية.</p>
          </div>
        </div>
        <div className="panel">
          <EmptyState
            icon="shield"
            title="لا تملك صلاحية عرض التصنيفات"
            description="تواصل مع صاحب المتجر إذا كنت تحتاج إلى الوصول."
            action={<Link className="btn btn--outline btn--sm" href="/dashboard">العودة للوحة التحكم</Link>}
          />
        </div>
      </>
    );
  }

  let categories: CategoryDto[];
  try {
    categories = await apiFetch<CategoryDto[]>(`/stores/${membership.storeId}/categories`);
  } catch (error) {
    return (
      <>
        <div className="page-head">
          <div>
            <h1>التصنيفات</h1>
            <p>تنظيم منتجات المتجر في تصنيفات رئيسية وفرعية.</p>
          </div>
        </div>
        <Alert tone="danger">{actionError(error)}</Alert>
      </>
    );
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>التصنيفات</h1>
          <p>أنشئ تصنيفات متداخلة ورتّبها، مع الحفاظ على ارتباط المنتجات.</p>
        </div>
      </div>
      <CategoryManager categories={categories} canManage={canManage} />
    </>
  );
}
