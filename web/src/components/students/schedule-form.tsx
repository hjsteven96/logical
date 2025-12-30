"use client";

import { useActionState } from "react";

import { updateScheduleAction, type ScheduleFormState } from "@/app/(dashboard)/students/[id]/actions";
import { Button } from "@/components/ui/button";

const DAYS = [
  { value: "MON", label: "월" },
  { value: "TUE", label: "화" },
  { value: "WED", label: "수" },
  { value: "THU", label: "목" },
  { value: "FRI", label: "금" },
  { value: "SAT", label: "토" },
  { value: "SUN", label: "일" },
];

const timeOptions = Array.from({ length: (22 - 7) * 2 + 3 }, (_, idx) => {
  const totalMinutes = 7 * 60 + idx * 30;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
});

const initialState: ScheduleFormState = {};

interface Props {
  studentId: string;
  defaultOfflineDays: string[];
  defaultOnlineDay?: string;
  defaultOnlineTime?: string;
}

export function ScheduleForm({ studentId, defaultOfflineDays, defaultOnlineDay, defaultOnlineTime }: Props) {
  const boundAction = updateScheduleAction.bind(null, studentId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-xl border p-4">
      <div>
        <p className="text-sm font-medium">오프라인 수업 요일</p>
        <div className="mt-2 grid grid-cols-4 gap-2 text-sm">
          {DAYS.map((day) => (
            <label key={day.value} className="flex items-center gap-2 rounded-md border px-3 py-2">
              <input
                type="checkbox"
                name="offlineDays"
                value={day.value}
                defaultChecked={defaultOfflineDays.includes(day.value)}
                className="h-4 w-4"
              />
              {day.label}
            </label>
          ))}
        </div>
      </div>
      <div className="grid gap-2">
        <p className="text-sm font-medium">온라인 수업</p>
        <div className="flex flex-col gap-2 md:flex-row">
          <select
            name="onlineDay"
            defaultValue={defaultOnlineDay ?? ""}
            className="h-10 rounded-md border px-3 text-sm"
          >
            <option value="">요일 선택</option>
            {DAYS.map((day) => (
              <option key={day.value} value={day.value}>
                {day.label}
              </option>
            ))}
          </select>
          <select
            name="onlineTime"
            defaultValue={defaultOnlineTime ?? "19:00"}
            className="h-10 rounded-md border px-3 text-sm"
          >
            {timeOptions.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs text-muted-foreground">온라인 요일/시간을 비워두면 저장되지 않습니다.</p>
      </div>
      {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
      {state?.success && <p className="text-sm text-emerald-600">저장 완료</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "저장 중..." : "일정 저장"}
      </Button>
    </form>
  );
}
