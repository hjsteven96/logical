import type { UserRole } from "@/lib/types";

export type Permission =
  | "students.manage"
  | "sessions.manage"
  | "attendance.edit"
  | "homework.manage"
  | "tests.manage"
  | "reports.manage"
  | "operations.manage"
  | "feedback.manage"
  | "settings.manage";

const roleMatrix: Record<UserRole, Permission[]> = {
  SUPER: [
    "students.manage",
    "sessions.manage",
    "attendance.edit",
    "homework.manage",
    "tests.manage",
    "reports.manage",
    "operations.manage",
    "feedback.manage",
    "settings.manage",
  ],
  STAFF: [
    "students.manage",
    "sessions.manage",
    "attendance.edit",
    "homework.manage",
    "tests.manage",
    "reports.manage",
    "operations.manage",
    "feedback.manage",
  ],
  TEACHER: [
    "students.manage",
    "attendance.edit",
    "homework.manage",
    "tests.manage",
    "reports.manage",
    "feedback.manage",
  ],
};

export function can(role: UserRole, permission: Permission) {
  return roleMatrix[role]?.includes(permission);
}
