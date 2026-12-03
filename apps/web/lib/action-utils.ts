import type { ZodError } from "zod";

export interface ActionState {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: string;
}

export const initialActionState: ActionState = {};

export function zodState(error: ZodError): ActionState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  const first = error.issues[0]?.message ?? "تحقق من الحقول المدخلة";
  return { error: first, fieldErrors };
}

export function safeNext(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}

export function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}
