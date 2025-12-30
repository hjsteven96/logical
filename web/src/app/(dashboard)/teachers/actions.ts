"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

import { appendAuditLog, createTeacherWithUser, readDb } from "@/lib/data-access";
import { requireUser } from "@/lib/auth";
import { teacherInputSchema } from "@/lib/schemas";

interface TeacherFormState {
  error?: string;
  success?: boolean;
}

const DEFAULT_TEACHER_PASSWORD = process.env.TEACHER_DEFAULT_PASSWORD ?? "logical123!";

export async function createTeacherAction(
  _: TeacherFormState,
  formData: FormData,
): Promise<TeacherFormState> {
  const session = await requireUser("SUPER");
  const parsed = teacherInputSchema.safeParse({
    name: String(formData.get("name") || ""),
    email: String(formData.get("email") || ""),
    phone: String(formData.get("phone") || ""),
    isOffline: formData.get("isOffline") === "on",
    isOnline: formData.get("isOnline") === "on",
  });
  if (!parsed.success) {
    return { error: "입력값을 확인해주세요." };
  }
  if (!parsed.data.isOffline && !parsed.data.isOnline) {
    return { error: "근무 유형을 최소 1개 이상 선택하세요." };
  }
  const roleSet = new Set<string>();
  if (parsed.data.isOffline) {
    roleSet.add("CARING");
    roleSet.add("PRACTICAL");
  }
  if (parsed.data.isOnline) {
    roleSet.add("LOGIC");
    roleSet.add("REPORT");
  }
  const db = await readDb();
  if (db.users.some((user) => user.email === parsed.data.email)) {
    return { error: "이미 사용 중인 이메일입니다." };
  }
  const passwordHash = await bcrypt.hash(DEFAULT_TEACHER_PASSWORD, 10);
  await createTeacherWithUser({
    ...parsed.data,
    roles: Array.from(roleSet),
    color: undefined,
    passwordHash,
  });
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "teacher",
    action: "CREATE",
  });
  revalidatePath("/teachers");
  return { success: true };
}
