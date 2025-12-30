"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

import { saveWorkScheduleAction } from "@/app/(dashboard)/work-schedule/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { Badge } from "@/components/ui/badge";

interface WorkScheduleCalendarProps {
  teacherId: string;
  weekStartISO: string;
  weekDays: Date[];
  dayLabels: string[];
  dayCodes: string[];
  currentSchedule: string[];
  prevWeekLink: string;
  nextWeekLink: string;
}

export function WorkScheduleCalendar({
  teacherId,
  weekStartISO,
  weekDays,
  dayLabels,
  dayCodes,
  currentSchedule,
  prevWeekLink,
  nextWeekLink,
}: WorkScheduleCalendarProps) {
  const router = useRouter();
  const [selectedDays, setSelectedDays] = useState<Set<string>>(new Set(currentSchedule));
  const [hasChanges, setHasChanges] = useState(false);
  const [isPending, startTransition] = useTransition();

  const today = new Date();
  const weekEnd = weekDays[6];

  const handleDayToggle = (dayCode: string) => {
    setSelectedDays((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(dayCode)) {
        newSet.delete(dayCode);
      } else {
        newSet.add(dayCode);
      }
      return newSet;
    });
    setHasChanges(true);
  };

  const handleSave = () => {
    startTransition(async () => {
      await saveWorkScheduleAction({
        teacherId,
        weekStartDate: weekStartISO,
        availableDays: Array.from(selectedDays),
      });
      setHasChanges(false);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Link href={prevWeekLink} className="text-primary">
          ◀ 이전 주
        </Link>
        <span className="font-semibold">
          {format(weekDays[0], "MM.dd", { locale: ko })} ~ {format(weekEnd, "MM.dd", { locale: ko })}
        </span>
        <Link href={nextWeekLink} className="text-primary">
          다음 주 ▶
        </Link>
      </div>

      <div className="grid gap-3 md:grid-cols-7">
        {weekDays.map((day, index) => {
          const dayCode = dayCodes[index];
          const dayLabel = dayLabels[index];
          const dateISO = format(day, "yyyy-MM-dd");
          const isToday = format(day, "yyyy-MM-dd") === format(today, "yyyy-MM-dd");
          const isSelected = selectedDays.has(dayCode);

          return (
            <Card key={dayCode} className={isToday ? "border-primary" : undefined}>
              <CardContent className="p-0">
                <div className="flex items-center justify-between border-b px-3 py-2 text-sm font-semibold">
                  <span>
                    {dayLabel} ({format(day, "MM/dd")})
                  </span>
                  {isToday && <Badge variant="secondary">오늘</Badge>}
                </div>
                <div className="flex flex-col items-center justify-center gap-3 p-6">
                  <Toggle
                    pressed={isSelected}
                    onPressedChange={() => handleDayToggle(dayCode)}
                    variant="outline"
                    size="lg"
                    className="w-full py-6 text-base font-semibold data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                  >
                    {isSelected ? "ON" : "OFF"}
                  </Toggle>
                  <p className="text-sm font-medium text-muted-foreground">
                    {isSelected ? "근무 가능" : "근무 불가"}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={!hasChanges || isPending}>
          {isPending ? "저장 중..." : "저장"}
        </Button>
      </div>
    </div>
  );
}
