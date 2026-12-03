"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  invitationAcceptSchema,
  invitationCreateSchema,
  memberUpdateSchema,
  type StoreSummaryDto,
} from "@matjarak/shared";
import { apiFetch, actionError } from "../api";
import { getDashboardContext } from "../context";
import { setActiveStoreId } from "../session";
import { formString, zodState, type ActionState } from "../action-utils";

export async function inviteMemberAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { membership } = await getDashboardContext();
  if (!membership) return { error: "لا تملك متجراً نشطاً" };

  const permissions = formData.getAll("permissions").filter((value): value is string => typeof value === "string");
  const parsed = invitationCreateSchema.safeParse({
    email: formString(formData, "email"),
    role: formString(formData, "role"),
    permissions,
  });
  if (!parsed.success) return zodState(parsed.error);

  try {
    await apiFetch(`/stores/${membership.storeId}/invitations`, {
      method: "POST",
      body: parsed.data,
      persistRefresh: true,
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  revalidatePath("/dashboard/team");
  return { success: "تم إرسال الدعوة. تصل صلاحيتها إلى 7 أيام." };
}

export async function updateMemberAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { membership } = await getDashboardContext();
  if (!membership) return { error: "لا تملك متجراً نشطاً" };
  const memberId = formString(formData, "memberId");
  if (!memberId) return { error: "الموظف غير محدد" };

  const permissions = formData.getAll("permissions").filter((value): value is string => typeof value === "string");
  const parsed = memberUpdateSchema.safeParse({
    role: formString(formData, "role") || undefined,
    permissions,
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) return zodState(parsed.error);

  try {
    await apiFetch(`/stores/${membership.storeId}/members/${memberId}`, {
      method: "PATCH",
      body: parsed.data,
      persistRefresh: true,
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  revalidatePath("/dashboard/team");
  return { success: "تم تحديث بيانات الموظف وصلاحياته" };
}

export async function deactivateMemberAction(formData: FormData): Promise<void> {
  const { membership } = await getDashboardContext();
  const memberId = formString(formData, "memberId");
  if (membership && memberId) {
    try {
      await apiFetch(`/stores/${membership.storeId}/members/${memberId}`, {
        method: "DELETE",
        persistRefresh: true,
      });
    } catch {
      // The team page will reflect the actual state
    }
  }
  revalidatePath("/dashboard/team");
}

export async function acceptInvitationAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = invitationAcceptSchema.safeParse({ token: formString(formData, "token") });
  if (!parsed.success) return zodState(parsed.error);

  let store: StoreSummaryDto;
  try {
    store = await apiFetch<StoreSummaryDto>("/invitations/accept", {
      method: "POST",
      body: parsed.data,
      persistRefresh: true,
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  await setActiveStoreId(store.id);
  redirect("/dashboard?joined=1");
}
