"use client";

import { useActionState, type ReactNode } from "react";
import type { CategoryDto } from "@matjarak/shared";
import { Icon } from "../icons";
import { Alert, EmptyState } from "../ui";
import { initialActionState } from "../../lib/action-utils";
import {
  createCategoryAction,
  deleteCategoryAction,
  reorderCategoriesAction,
  updateCategoryAction,
} from "../../lib/actions/categories";
import { ConfirmSubmitButton, SubmitButton } from "./submit-button";

export function CategoryManager({
  categories,
  canManage,
}: {
  categories: CategoryDto[];
  canManage: boolean;
}) {
  return (
    <div className="dash-stack">
      {canManage ? (
        <section className="panel">
          <div className="panel__head">
            <div>
              <h2>إضافة تصنيف</h2>
              <p>أنشئ تصنيفاً رئيسياً أو أضفه كتصنيف فرعي.</p>
            </div>
            <span className="badge badge--teal"><Icon name="plus" size={12} /> جديد</span>
          </div>
          <CreateCategoryForm categories={categories} />
        </section>
      ) : (
        <Alert tone="info">يمكنك عرض التصنيفات، لكن لا تملك صلاحية تعديلها.</Alert>
      )}

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>تصنيفات المتجر</h2>
            <p>{categories.length} تصنيفاً · تظهر تغييرات الحالة والترتيب فور حفظها.</p>
          </div>
        </div>
        {categories.length === 0 ? (
          <EmptyState
            icon="grid"
            title="لا توجد تصنيفات بعد"
            description={canManage ? "أنشئ أول تصنيف لتبدأ تنظيم منتجات متجرك." : "لم تتم إضافة تصنيفات لهذا المتجر بعد."}
          />
        ) : (
          <CategoryTree categories={categories} canManage={canManage} parentId={null} depth={0} />
        )}
      </section>
    </div>
  );
}

function CreateCategoryForm({ categories }: { categories: CategoryDto[] }) {
  const [state, action] = useActionState(createCategoryAction, initialActionState);
  return (
    <form action={action} className="form-stack">
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      {state.success ? <Alert tone="success">{state.success}</Alert> : null}
      <div className="form-grid form-grid--2">
        <div className="field">
          <label className="field__label" htmlFor="category-name">اسم التصنيف</label>
          <input
            id="category-name"
            name="name"
            className={`input ${state.fieldErrors?.name ? "is-invalid" : ""}`}
            maxLength={80}
            required
          />
          {state.fieldErrors?.name ? <span className="field__error">{state.fieldErrors.name}</span> : null}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="category-parent">التصنيف الأب</label>
          <select id="category-parent" name="parentId" className="select" defaultValue="">
            <option value="">تصنيف رئيسي</option>
            {categories.filter((category) => category.isActive).map((category) => (
              <option value={category.id} key={category.id}>{category.name}</option>
            ))}
          </select>
          {state.fieldErrors?.parentId ? <span className="field__error">{state.fieldErrors.parentId}</span> : null}
        </div>
      </div>
      <div className="form-actions">
        <span className="field__hint">يمكنك تغيير الترتيب والحالة بعد إنشاء التصنيف.</span>
        <SubmitButton variant="primary" icon="plus">إضافة التصنيف</SubmitButton>
      </div>
    </form>
  );
}

function CategoryTree({
  categories,
  canManage,
  parentId,
  depth,
}: {
  categories: CategoryDto[];
  canManage: boolean;
  parentId: string | null;
  depth: number;
}) {
  const siblings = categories
    .filter((category) => category.parentId === parentId)
    .sort((left, right) => left.sortOrder - right.sortOrder || left.name.localeCompare(right.name, "ar"));
  if (siblings.length === 0) return null;

  return (
    <div className="member-list" role={depth === 0 ? "list" : undefined} aria-label={depth === 0 ? "شجرة التصنيفات" : undefined}>
      {siblings.map((category, index) => {
        const children = categories.filter((item) => item.parentId === category.id);
        return (
          <CategoryEntry
            key={category.id}
            category={category}
            categories={categories}
            siblings={siblings}
            index={index}
            canManage={canManage}
            hasChildren={children.length > 0}
            depth={depth}
          >
            <CategoryTree categories={categories} canManage={canManage} parentId={category.id} depth={depth + 1} />
          </CategoryEntry>
        );
      })}
    </div>
  );
}

function CategoryEntry({
  category,
  categories,
  siblings,
  index,
  canManage,
  hasChildren,
  depth,
  children,
}: {
  category: CategoryDto;
  categories: CategoryDto[];
  siblings: CategoryDto[];
  index: number;
  canManage: boolean;
  hasChildren: boolean;
  depth: number;
  children: ReactNode;
}) {
  const [updateState, updateAction] = useActionState(updateCategoryAction, initialActionState);
  const [deleteState, deleteAction] = useActionState(deleteCategoryAction, initialActionState);
  const [reorderState, reorderAction] = useActionState(reorderCategoriesAction, initialActionState);

  return (
    <details className="member-card" role="listitem" style={{ marginInlineStart: depth ? Math.min(depth, 4) * 14 : 0 }}>
      <summary className="member-card__summary">
        <span className="member-card__avatar"><Icon name={depth ? "grid" : "package"} size={17} /></span>
        <div style={{ minWidth: 0 }}>
          <div className="member-card__name">{category.name}</div>
          <div className="member-card__email">{category.productCount} منتج مرتبط</div>
        </div>
        <div className="member-card__meta">
          <span className={`badge ${category.isActive ? "badge--success" : "badge--neutral"}`}>
            {category.isActive ? "فعال" : "غير فعال"}
          </span>
          <Icon name="chevronDown" size={16} className="member-card__chevron" />
        </div>
      </summary>
      <div className="member-card__body">
        {canManage ? (
          <>
            {updateState.error ? <Alert tone="danger">{updateState.error}</Alert> : null}
            {updateState.success ? <Alert tone="success">{updateState.success}</Alert> : null}
            <form action={updateAction} className="form-stack">
              <input type="hidden" name="categoryId" value={category.id} />
              <div className="form-grid form-grid--2">
                <div className="field">
                  <label className="field__label" htmlFor={`category-name-${category.id}`}>اسم التصنيف</label>
                  <input
                    id={`category-name-${category.id}`}
                    name="name"
                    defaultValue={category.name}
                    className={`input ${updateState.fieldErrors?.name ? "is-invalid" : ""}`}
                    maxLength={80}
                    required
                  />
                  {updateState.fieldErrors?.name ? <span className="field__error">{updateState.fieldErrors.name}</span> : null}
                </div>
                <div className="field">
                  <label className="field__label" htmlFor={`category-parent-${category.id}`}>التصنيف الأب</label>
                  <select
                    id={`category-parent-${category.id}`}
                    name="parentId"
                    className="select"
                    defaultValue={category.parentId ?? ""}
                  >
                    <option value="">تصنيف رئيسي</option>
                    {categories.filter((item) => item.id !== category.id && item.isActive).map((item) => (
                      <option value={item.id} key={item.id}>{item.name}</option>
                    ))}
                  </select>
                  {updateState.fieldErrors?.parentId ? <span className="field__error">{updateState.fieldErrors.parentId}</span> : null}
                </div>
              </div>
              <label className="checkbox-row">
                <input type="checkbox" name="isActive" defaultChecked={category.isActive} />
                <span>التصنيف فعال</span>
              </label>
              <div className="form-actions">
                <span className="field__hint">عدد المنتجات المرتبطة: {category.productCount}</span>
                <SubmitButton variant="primary" icon="check">حفظ التعديلات</SubmitButton>
              </div>
            </form>

            {siblings.length > 1 ? (
              <form action={reorderAction} className="member-actions">
                <input type="hidden" name="categoryIds" value={JSON.stringify(siblings.map((item) => item.id))} />
                <input type="hidden" name="parentId" value={category.parentId ?? ""} />
                <input type="hidden" name="index" value={index} />
                <span className="small muted">ترتيب هذا التصنيف بين إخواته</span>
                <div className="flex gap-2">
                  <button className="btn btn--outline btn--sm" type="submit" name="direction" value="up" disabled={index === 0}>
                    <Icon name="arrowRight" size={14} /> للأعلى
                  </button>
                  <button
                    className="btn btn--outline btn--sm"
                    type="submit"
                    name="direction"
                    value="down"
                    disabled={index === siblings.length - 1}
                  >
                    <Icon name="arrowLeft" size={14} /> للأسفل
                  </button>
                </div>
                {reorderState.error ? <Alert tone="danger">{reorderState.error}</Alert> : null}
                {reorderState.success ? <Alert tone="success">{reorderState.success}</Alert> : null}
              </form>
            ) : null}

            {deleteState.error ? <Alert tone="danger">{deleteState.error}</Alert> : null}
            {deleteState.success ? <Alert tone="success">{deleteState.success}</Alert> : null}
            {category.productCount > 0 || hasChildren ? (
              <div className="notice-line mt-3">
                <Icon name="info" size={15} />
                {category.productCount > 0
                  ? "لا يمكن حذف تصنيف مرتبط بمنتجات."
                  : "انقل أو احذف التصنيفات الفرعية أولاً."}
              </div>
            ) : (
              <form action={deleteAction} className="member-actions">
                <input type="hidden" name="categoryId" value={category.id} />
                <span className="small muted">الحذف يؤرشف التصنيف ولا يحذف بيانات المتجر نهائياً.</span>
                <ConfirmSubmitButton message={`هل تريد حذف التصنيف «${category.name}»؟`}>
                  حذف التصنيف
                </ConfirmSubmitButton>
              </form>
            )}
          </>
        ) : null}
        {children ? <div className="mt-4">{children}</div> : null}
      </div>
    </details>
  );
}
