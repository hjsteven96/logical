"use server";

import { revalidatePath } from "next/cache";

import { appendAuditLog, saveHomeworkItem, saveHomeworkPlan } from "@/lib/data-access";
import { requireUser } from "@/lib/auth";
import { homeworkItemSchema, homeworkPlanSchema } from "@/lib/schemas";

export interface HomeworkState {
  error?: string;
  success?: boolean;
}

export async function createHomeworkPlanAction(_: HomeworkState, formData: FormData): Promise<HomeworkState> {
  const session = await requireUser(["SUPER", "STAFF", "TEACHER"]);
  const parsed = homeworkPlanSchema.safeParse({
    studentId: String(formData.get("studentId") || ""),
    weekId: String(formData.get("weekId") || ""),
    totalLines: Number(formData.get("totalLines") || 0),
  });
  if (!parsed.success) return { error: "숙제 계획 정보를 확인해주세요." };
  const planId = await saveHomeworkPlan({ ...parsed.data, createdAt: new Date().toISOString() });
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "homeworkPlan",
    entityId: planId,
    action: "CREATE",
  });
  revalidatePath("/homework");
  return { success: true };
}

export async function createHomeworkItemAction(_: HomeworkState, formData: FormData): Promise<HomeworkState> {
  const session = await requireUser(["SUPER", "TEACHER"]);
  const parsed = homeworkItemSchema.safeParse({
    planId: String(formData.get("planId") || ""),
    date: String(formData.get("date") || ""),
    type: String(formData.get("type") || ""),
    lessonUnitId: String(formData.get("lessonUnitId") || "") || undefined,
    order: Number(formData.get("order") || 1),
    description: String(formData.get("description") || "") || undefined,
  });
  if (!parsed.success) return { error: "숙제 항목 정보를 확인해주세요." };
  const payload = {
    ...parsed.data,
    lessonUnitId: parsed.data.lessonUnitId || undefined,
    description: parsed.data.description || undefined,
  };
  const itemId = await saveHomeworkItem(payload);
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "homeworkItem",
    entityId: itemId,
    action: "CREATE",
  });
  revalidatePath("/homework");
  return { success: true };
}
