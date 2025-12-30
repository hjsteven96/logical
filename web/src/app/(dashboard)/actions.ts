"use server";

import { redirect } from "next/navigation";

import { appendAuditLog } from "@/lib/data-access";
import { invalidateSessionCookie, requireUser } from "@/lib/auth";

export async function logout() {
  const session = await requireUser();
  await invalidateSessionCookie();
  await appendAuditLog({
    actorId: session.userId,
    actorName: session.name,
    actorRole: session.role,
    entity: "system",
    action: "LOGOUT",
  });
  redirect("/login");
}
