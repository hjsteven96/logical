import type { UserRole } from "@/lib/types";

export type NavIcon =
  | "dashboard"
  | "students"
  | "rooms"
  | "sessionTimes"
  | "offlineShifts"
  | "teachers"
  | "sessions"
  | "workSchedule"
  | "onlineSchedule";

export interface NavItem {
  id: string;
  label: string;
  description?: string;
  href: string;
  icon: NavIcon;
  roles: UserRole[];
  items?: NavItem[];
  group: string;
}

export const NAV_SECTIONS: NavItem[] = [
  {
    id: "dashboard",
    label: "대시보드",
    href: "/dashboard",
    icon: "dashboard",
    roles: ["SUPER", "STAFF"],
    group: "대시보드",
  },
  {
    id: "students",
    label: "학생 관리",
    href: "/students",
    icon: "students",
    roles: ["SUPER", "STAFF"],
    group: "학생",
  },
  {
    id: "teachers",
    label: "선생님 관리",
    href: "/teachers",
    icon: "teachers",
    roles: ["SUPER"],
    group: "선생",
  },
  {
    id: "rooms",
    label: "강의실 관리",
    href: "/rooms",
    icon: "rooms",
    roles: ["SUPER"],
    group: "설정",
  },
  {
    id: "offlineShifts",
    label: "오프라인 근무",
    href: "/offline-shifts",
    icon: "offlineShifts",
    roles: ["SUPER", "STAFF"],
    group: "선생",
  },
  {
    id: "sessionTimes",
    label: "수업 시간 관리",
    href: "/session-times",
    icon: "sessionTimes",
    roles: ["SUPER"],
    group: "설정",
  },
  {
    id: "sessions",
    label: "오프라인 수업 시간표",
    href: "/sessions",
    icon: "sessions",
    roles: ["SUPER", "STAFF", "TEACHER"],
    group: "학생",
  },
  {
    id: "workSchedule",
    label: "출근 요일 관리",
    href: "/work-schedule",
    icon: "workSchedule",
    roles: ["TEACHER"],
    group: "",
  },
  {
    id: "onlineSchedule",
    label: "온라인 수업 시간표",
    href: "/online-schedule",
    icon: "onlineSchedule",
    roles: ["ONLINE_TEACHER"],
    group: "",
  },
];

export function getNavForRole(role: UserRole) {
  return NAV_SECTIONS.filter((item) => item.roles.includes(role));
}
