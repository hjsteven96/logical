"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

import { appendAuditLog, findUserByEmail, readDb } from "@/lib/data-access";
import { createSessionCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/schemas";

export interface LoginState {
  error?: string;
}

export async function loginAction(_: LoginState, formData: FormData): Promise<LoginState> {
  const redirectTo = (formData.get("redirectTo") as string) ?? "/dashboard";
  const data = {
    email: String(formData.get("email") || "").toLowerCase(),
    password: String(formData.get("password") || ""),
  };
  const parsed = loginSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "이메일과 비밀번호를 확인해주세요." };
  }

  const db = await readDb();
  const user = findUserByEmail(db, parsed.data.email);
  if (!user) {
    return { error: "계정을 찾을 수 없습니다." };
  }
  const match = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!match) {
    return { error: "비밀번호가 일치하지 않습니다." };
  }

  await createSessionCookie({
    userId: user.id,
    role: user.role,
    name: user.name,
    teacherProfileId: user.teacherProfileId,
  });
  await appendAuditLog({
    actorId: user.id,
    actorName: user.name,
    actorRole: user.role,
    entity: "system",
    action: "LOGIN",
  });

  redirect(redirectTo);
}
