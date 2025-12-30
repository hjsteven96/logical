import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SESSION_COOKIE_NAME } from "./constants";
import type { UserRole } from "./types";
import {
  type SessionPayload,
  parseSession,
  signSession,
} from "./session-core";

export async function createSessionCookie(payload: SessionPayload) {
  const token = await signSession(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 8,
  });
  return token;
}

export async function invalidateSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    return await parseSession(token);
  } catch (error) {
    console.error("session decode failed", error);
    store.delete(SESSION_COOKIE_NAME);
    return null;
  }
}

export async function requireUser(roles?: UserRole[] | UserRole) {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  if (roles) {
    const allowed = Array.isArray(roles) ? roles : [roles];
    if (!allowed.includes(session.role)) {
      redirect("/unauthorized");
    }
  }
  return session;
}
