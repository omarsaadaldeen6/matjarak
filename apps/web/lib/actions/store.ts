"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  storeCreateSchema,
  storeUpdateSchema,
  type StoreDto,
} from "@matjarak/shared";
import { apiFetch, actionError } from "../api";
import { getDashboardContext } from "../context";
import { setActiveStoreId } from "../session";
import { formString, zodState, type ActionState } from "../action-utils";

export async function createStoreAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = storeCreateSchema.safeParse({
    name: formString(formData, "name"),
    currency: formString(formData, "currency"),
    timezone: formString(formData, "timezone"),
  });
  if (!parsed.success) return zodState(parsed.error);

  let store: StoreDto;
  try {
    store = await apiFetch<StoreDto>("/stores", {
      method: "POST",
      body: parsed.data,
      persistRefresh: true,
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  await setActiveStoreId(store.id);
  redirect("/dashboard");
}

export async function switchStoreAction(formData: FormData): Promise<void> {
  const storeId = formString(formData, "storeId");
  const { memberships } = await getDashboardContext();
  if (memberships.some((item) => item.storeId === storeId)) {
    await setActiveStoreId(storeId);
  }
  redirect("/dashboard");
}

export async function updateStoreAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { membership } = await getDashboardContext();
  if (!membership) return { error: "لا تملك متجراً نشطاً" };

  const phone = formString(formData, "phone").trim();
  const address = formString(formData, "address").trim();
  const threshold = Number(formString(formData, "lowStockThreshold"));

  const parsed = storeUpdateSchema.safeParse({
    name: formString(formData, "name"),
    currency: formString(formData, "currency"),
    timezone: formString(formData, "timezone"),
    invoicePrefix: formString(formData, "invoicePrefix"),
    language: formString(formData, "language"),
    lowStockThreshold: Number.isFinite(threshold) ? threshold : undefined,
    phone: phone.length > 0 ? phone : null,
    address: address.length > 0 ? address : null,
  });
  if (!parsed.success) return zodState(parsed.error);

  try {
    await apiFetch(`/stores/${membership.storeId}`, {
      method: "PATCH",
      body: parsed.data,
      persistRefresh: true,
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  return { success: "تم حفظ إعدادات المتجر" };
}
