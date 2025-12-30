"use client";

import { useActionState, useState, type ReactNode } from "react";

import { updateStudentAction, type StudentFormState } from "@/app/(dashboard)/students/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { StudentOverview } from "@/lib/queries";
import { gradeNumberToLabel } from "@/lib/utils";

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

interface TeacherOption {
  id: string;
  name: string;
  email?: string | null;
}

interface EditStudentDialogProps {
  student: StudentOverview;
  onlineTeachers: TeacherOption[];
  children?: ReactNode;
}

export function EditStudentDialog({ student, onlineTeachers, children }: EditStudentDialogProps) {
  const [open, setOpen] = useState(false);
  const [classMode, setClassMode] = useState<"OFFLINE" | "ONLINE">(student.classMode ?? "OFFLINE");
  const [state, formAction, pending] = useActionState(
    updateStudentAction.bind(null, student.id),
    {} as StudentFormState,
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children ?? <button className="text-primary hover:underline">{student.name}</button>}
      </DialogTrigger>
      <DialogContent className="max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{student.name} 정보 수정</DialogTitle>
          <DialogDescription>학년, 연락처, 수업 요일을 수정할 수 있습니다.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          <div className="grid gap-2">
            <Label htmlFor={`name-${student.id}`}>이름</Label>
            <Input id={`name-${student.id}`} name="name" defaultValue={student.name} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`grade-${student.id}`}>학년</Label>
            <select
              id={`grade-${student.id}`}
              name="gradeNumber"
              className="h-10 rounded-md border px-3 text-sm"
              defaultValue={student.gradeNumber}
              required
            >
              {[...Array(12)].map((_, idx) => {
                const grade = idx + 1;
                return (
                  <option key={grade} value={grade}>
                    {gradeNumberToLabel(grade)}
                  </option>
                );
              })}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`school-${student.id}`}>학교</Label>
            <Input id={`school-${student.id}`} name="school" defaultValue={student.school ?? ""} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`phone-${student.id}`}>휴대폰 번호</Label>
            <Input
              id={`phone-${student.id}`}
              name="phoneNumber"
              type="tel"
              defaultValue={student.phoneNumber ?? ""}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`teacher-${student.id}`}>담당 선생</Label>
            <Input
              id={`teacher-${student.id}`}
              name="primaryTeacherId"
              list={`teacher-options-${student.id}`}
              defaultValue={student.primaryTeacherId ?? ""}
              placeholder="온라인 담당 선생 선택"
            />
            <datalist id={`teacher-options-${student.id}`}>
              {onlineTeachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name}
                </option>
              ))}
            </datalist>
          </div>
          <div className="space-y-2">
            <Label>수업 구분</Label>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="classMode"
                  value="OFFLINE"
                  defaultChecked={classMode === "OFFLINE"}
                  onChange={() => setClassMode("OFFLINE")}
                />
                오프라인
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="classMode"
                  value="ONLINE"
                  defaultChecked={classMode === "ONLINE"}
                  onChange={() => setClassMode("ONLINE")}
                />
                온라인
              </label>
            </div>
          </div>
          {classMode === "OFFLINE" && (
            <div className="space-y-2 rounded-lg border p-3">
              <p className="text-sm font-medium">오프라인 수업 요일</p>
              <div className="grid grid-cols-4 gap-2 text-sm">
                {DAYS.map((day) => (
                  <label key={day.value} className="flex items-center gap-2 rounded-md border px-3 py-2">
                    <input
                      type="checkbox"
                      name="offlineDays"
                      value={day.value}
                      defaultChecked={student.offlineDays.includes(day.value)}
                      className="h-4 w-4"
                    />
                    {day.label}
                  </label>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-2 rounded-lg border p-3">
            <p className="text-sm font-medium">온라인 수업</p>
            <div className="flex flex-col gap-2 md:flex-row">
              <select
                name="onlineDay"
                className="h-10 rounded-md border px-3 text-sm"
                defaultValue={student.onlineDay ?? ""}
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
                className="h-10 rounded-md border px-3 text-sm"
                defaultValue={student.onlineTime ?? "19:00"}
              >
                {timeOptions.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-muted-foreground">온라인 요일/시간은 반드시 선택해주세요.</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`notes-${student.id}`}>메모</Label>
            <Textarea id={`notes-${student.id}`} name="notes" rows={3} defaultValue={student.notes ?? ""} />
          </div>
          {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
          {state?.success && <p className="text-sm text-emerald-600">저장 완료</p>}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
