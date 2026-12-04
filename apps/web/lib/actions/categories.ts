"use server";

import { revalidatePath } from "next/cache";
import {
  categoryCreateSchema,
  categoryReorderSchema,
  categoryUpdateSchema,
} from "@matjarak/shared";
import { apiFetch, actionError } from "../api";
import { getDashboardContext } from "../context";
import { formString, zodState, type ActionState } from "../action-utils";

const CATEGORIES_PATH = "/dashboard/categories";

export async function createCategoryAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { membership } = await getDashboardContext();
  if (!membership) return { error: "لا تملك متجراً نشطاً" };
  const parentId = formString(formData, "parentId");
  const parsed = categoryCreateSchema.safeParse({
    name: formString(formData, "name"),
    parentId: parentId || null,
  });
  if (!parsed.success) return zodState(parsed.error);

  try {
    await apiFetch(`/stores/${membership.storeId}/categories`, {
      method: "POST",
      body: parsed.data,
      persistRefresh: true,
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  revalidatePath(CATEGORIES_PATH);
  return { success: "تم إنشاء التصنيف" };
}

export async function updateCategoryAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { membership } = await getDashboardContext();
  if (!membership) return { error: "لا تملك متجراً نشطاً" };
  const categoryId = formString(formData, "categoryId");
  if (!categoryId) return { error: "التصنيف غير محدد" };

  const parentId = formString(formData, "parentId");
  const parsed = categoryUpdateSchema.safeParse({
    name: formString(formData, "name"),
    parentId: parentId || null,
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) return zodState(parsed.error);

  try {
    await apiFetch(`/stores/${membership.storeId}/categories/${categoryId}`, {
      method: "PATCH",
      body: parsed.data,
      persistRefresh: true,
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  revalidatePath(CATEGORIES_PATH);
  return { success: "تم تحديث التصنيف" };
}

export async function reorderCategoriesAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { membership } = await getDashboardContext();
  if (!membership) return { error: "لا تملك متجراً نشطاً" };

  let orderInput: unknown;
  try {
    orderInput = JSON.parse(formString(formData, "categoryIds"));
  } catch {
    return { error: "تعذّر قراءة ترتيب التصنيفات" };
  }
  const parsedOrder = categoryReorderSchema.safeParse({
    categoryIds: orderInput,
    parentId: formString(formData, "parentId") || null,
  });
  if (!parsedOrder.success) return zodState(parsedOrder.error);

  const direction = formString(formData, "direction");
  const index = Number(formString(formData, "index"));
  if (!Number.isInteger(index) || !["up", "down"].includes(direction)) {
    return { error: "بيانات ترتيب التصنيفات غير صالحة" };
  }

  const reordered = [...parsedOrder.data.categoryIds];
  const nextIndex = index + (direction === "up" ? -1 : 1);
  if (index < 0 || index >= reordered.length || nextIndex < 0 || nextIndex >= reordered.length) {
    return { error: "لا يمكن نقل التصنيف في هذا الاتجاه" };
  }
  [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];

  const parsed = categoryReorderSchema.safeParse({
    categoryIds: reordered,
    parentId: parsedOrder.data.parentId,
  });
  if (!parsed.success) return zodState(parsed.error);

  try {
    await apiFetch(`/stores/${membership.storeId}/categories/reorder`, {
      method: "PATCH",
      body: parsed.data,
      persistRefresh: true,
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  revalidatePath(CATEGORIES_PATH);
  return { success: "تم حفظ الترتيب" };
}

export async function deleteCategoryAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { membership } = await getDashboardContext();
  if (!membership) return { error: "لا تملك متجراً نشطاً" };
  const categoryId = formString(formData, "categoryId");
  if (!categoryId) return { error: "التصنيف غير محدد" };

  try {
    await apiFetch(`/stores/${membership.storeId}/categories/${categoryId}`, {
      method: "DELETE",
      persistRefresh: true,
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  revalidatePath(CATEGORIES_PATH);
  return { success: "تم حذف التصنيف" };
}
