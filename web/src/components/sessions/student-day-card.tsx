"use client";

import { useState, useTransition, type DragEvent } from "react";

import { updateDailyStatusAction } from "@/app/(dashboard)/sessions/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn, gradeNumberToLabel } from "@/lib/utils";
import { Info } from "lucide-react";

interface StudentDayCardProps {
  studentId: string;
  dayOfWeek: string;
  name: string;
  school?: string | null;
  gradeNumber: number;
  startTime?: string;
  endTime?: string;
  date: string;
  attendanceStatus?: "PRESENT" | "LATE" | "ABSENT";
  homeworkStatus?: "DONE" | "MISSING";
  questionCount?: number;
  isRescheduled?: boolean;
  rescheduleReason?: string | null;
  roomName?: string | null;
  draggable?: boolean;
  onDragStart?: (event: DragEvent<HTMLDivElement>) => void;
  onDragEnd?: () => void;
  onRequestReasonEdit?: () => void;
}

const attendanceOptions = [
  { value: "PRESENT", label: "출석" },
  { value: "LATE", label: "지각" },
  { value: "ABSENT", label: "결석" },
];

const homeworkOptions = [
  { value: "DONE", label: "제출" },
  { value: "MISSING", label: "미제출" },
];

const attendanceColors: Record<string, string> = {
  PRESENT: "bg-blue-50 text-blue-700 border-blue-200",
  LATE: "bg-yellow-50 text-yellow-700 border-yellow-200",
  ABSENT: "bg-red-50 text-red-700 border-red-200",
};

const homeworkColors: Record<string, string> = {
  DONE: "bg-blue-50 text-blue-700 border-blue-200",
  MISSING: "bg-red-50 text-red-700 border-red-200",
};

export function StudentDayCard(props: StudentDayCardProps) {
  const {
    studentId,
    dayOfWeek,
    date,
    name,
    school,
    gradeNumber,
    startTime,
    endTime,
    attendanceStatus,
    homeworkStatus,
    questionCount,
    isRescheduled,
    rescheduleReason,
    roomName,
    draggable = false,
    onDragStart,
    onDragEnd,
    onRequestReasonEdit,
  } = props;
  const [localAttendance, setLocalAttendance] = useState(attendanceStatus ?? "");
  const [localHomework, setLocalHomework] = useState(homeworkStatus ?? "");
  const [localQuestionCount, setLocalQuestionCount] = useState(questionCount ?? 0);
  const [pending, startTransition] = useTransition();

  const submit = (nextAttendance: string, nextHomework: string) => {
    if (!nextAttendance || !nextHomework) return;
    startTransition(() => {
      void updateDailyStatusAction(
        studentId,
        date,
        dayOfWeek,
        nextAttendance as "PRESENT" | "LATE" | "ABSENT",
        nextHomework as "DONE" | "MISSING",
      );
    });
  };

  const handleAttendanceChange = (value: string) => {
    setLocalAttendance(value);
    submit(value, localHomework || homeworkStatus || "DONE");
  };

  const handleHomeworkChange = (value: string) => {
    setLocalHomework(value);
    submit(localAttendance || attendanceStatus || "PRESENT", value);
  };

  const handleQuestionCountChange = (delta: number) => {
    const newCount = Math.max(0, localQuestionCount + delta);
    setLocalQuestionCount(newCount);
    startTransition(() => {
      void updateDailyStatusAction(
        studentId,
        date,
        dayOfWeek,
        (localAttendance || attendanceStatus || "PRESENT") as "PRESENT" | "LATE" | "ABSENT",
        (localHomework || homeworkStatus || "DONE") as "DONE" | "MISSING",
        newCount,
      );
    });
  };

  return (
    <div
      className={cn(
        "space-y-2 rounded-md border bg-primary/5 p-3 text-[12px] shadow-sm transition-colors",
        draggable && "cursor-grab active:cursor-grabbing",
        isRescheduled && "border-amber-300 bg-amber-50",
      )}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div
        className={cn(
          "flex items-center justify-between text-xs font-semibold",
          isRescheduled ? "text-amber-900" : "text-primary",
        )}
      >
        <div>
          <p>
            {startTime ?? "-"}~{endTime ?? "-"}
          </p>
          {roomName && <p className="text-[11px] font-normal text-muted-foreground">{roomName}</p>}
        </div>
        {isRescheduled && <Badge className="border border-amber-300 bg-white/80 text-[10px] text-amber-900">변경됨</Badge>}
      </div>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">{name}</p>
          <p className="text-[11px] text-muted-foreground">
            {school ?? "학교 미입력"} · {gradeNumberToLabel(gradeNumber)}
          </p>
        </div>
        {rescheduleReason && onRequestReasonEdit && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={onRequestReasonEdit}
            className="h-6 w-6 shrink-0 rounded-full text-muted-foreground"
            aria-label="사유 확인"
          >
            <Info className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex flex-col gap-0 text-xs sm:flex-row sm:gap-0.5">
        <div className="flex-1">
          <Label className="text-xs">출결</Label>
          <Select value={localAttendance || attendanceStatus} onValueChange={handleAttendanceChange}>
            <SelectTrigger
              className={cn(
                "capitalize",
                attendanceColors[localAttendance || attendanceStatus || ""] ?? "bg-white",
              )}
            >
              <SelectValue placeholder="선택" />
            </SelectTrigger>
            <SelectContent>
              {attendanceOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className={cn(attendanceColors[opt.value], "capitalize")}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1">
          <Label className="text-xs">숙제</Label>
          <Select value={localHomework || homeworkStatus} onValueChange={handleHomeworkChange}>
            <SelectTrigger
              className={cn("capitalize", homeworkColors[localHomework || homeworkStatus || ""] ?? "bg-white")}
            >
              <SelectValue placeholder="선택" />
            </SelectTrigger>
            <SelectContent>
              {homeworkOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className={cn(homeworkColors[opt.value], "capitalize")}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <Label className="text-xs">질문 횟수</Label>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={() => handleQuestionCountChange(-1)}
            disabled={localQuestionCount === 0}
            className="h-6 w-6"
          >
            -
          </Button>
          <span className="min-w-[1.5rem] text-center text-sm font-semibold">{localQuestionCount}</span>
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={() => handleQuestionCountChange(1)}
            className="h-6 w-6"
          >
            +
          </Button>
        </div>
      </div>
    </div>
  );
}
