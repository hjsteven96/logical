"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { UserMenu } from "@/components/layout/user-menu";
import type { NavIcon, NavItem } from "@/config/navigation";
import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  Building,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  GaugeCircle,
  Monitor,
  Users2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<NavIcon, LucideIcon> = {
  dashboard: GaugeCircle,
  students: Users2,
  rooms: Building,
  teachers: Briefcase,
  offlineShifts: CalendarClock,
  sessionTimes: CalendarDays,
  sessions: CalendarRange,
  workSchedule: CalendarCheck,
  onlineSchedule: Monitor,
};

interface SidebarProps {
  items: NavItem[];
  userName: string;
  role: string;
}

export function Sidebar({ items, role, userName }: SidebarProps) {
  const pathname = usePathname();
  const groupedItems = Array.from(
    items.reduce((acc, item) => {
      // For TEACHER and ONLINE_TEACHER roles, don't show group labels
      const group = role === "TEACHER" || role === "ONLINE_TEACHER" ? "" : (item.group ?? "기타");
      if (!acc.has(group)) {
        acc.set(group, []);
      }
      acc.get(group)!.push(item);
      return acc;
    }, new Map<string, NavItem[]>()),
  );
  return (
    <aside className="hidden h-screen min-w-[260px] border-r bg-white/95 px-4 py-6 md:sticky md:top-0 md:flex md:flex-col">
      <div className="mb-8 border-b pb-4">
        <p className="text-lg font-semibold">Logical Backoffice</p>
      </div>
      <nav className="flex flex-1 flex-col gap-6">
        {groupedItems.map(([groupLabel, group]) => (
          <div key={groupLabel} className="flex flex-col gap-1">
            {groupLabel && (
              <p className="px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{groupLabel}</p>
            )}
            {group.map((item) => {
              const active = pathname === item.href;
              const Icon = ICONS[item.icon];
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="mt-8 border-t pt-4">
        <UserMenu name={userName} role={role} />
      </div>
    </aside>
  );
}
