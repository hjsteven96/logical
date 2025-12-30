"use client";

import { useActionState, useState } from "react";

import { createStudentAction, type StudentFormState } from "@/app/(dashboard)/students/actions";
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
import { gradeNumberToLabel } from "@/lib/utils";

interface TeacherOption {
  id: string;
  name: string;
  email?: string | null;
}

interface AddStudentDialogProps {
  onlineTeachers: TeacherOption[];
}

const initialState: StudentFormState = {};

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

export function AddStudentDialog({ onlineTeachers }: AddStudentDialogProps) {
  const [open, setOpen] = useState(false);
  const [classMode, setClassMode] = useState<"OFFLINE" | "ONLINE">("OFFLINE");
  const [state, formAction, pending] = useActionState(async (prev: StudentFormState, formData: FormData) => {
    const next = await createStudentAction(prev, formData);
    if (next.success) setOpen(false);
    return next;
  }, initialState);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>학생 등록</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>새 학생 등록</DialogTitle>
          <DialogDescription>기본 정보와 학부모 연락처를 입력해주세요.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          <div className="grid gap-2">
            <Label htmlFor="name">이름</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="gradeNumber">학년</Label>
            <select
              id="gradeNumber"
              name="gradeNumber"
              required
              className="h-10 rounded-md border px-3 text-sm"
              defaultValue=""
            >
              <option value="" disabled>
                학년 선택
              </option>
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
            <Label htmlFor="school">학교</Label>
            <Input id="school" name="school" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phoneNumber">휴대폰 번호</Label>
            <Input id="phoneNumber" name="phoneNumber" type="tel" placeholder="010-0000-0000" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="primaryTeacherId">담당 선생 ID</Label>
            <Input
              id="primaryTeacherId"
              name="primaryTeacherId"
              placeholder="온라인 담당 선생 선택"
              list="onlineTeachers"
            />
            <datalist id="onlineTeachers">
              {onlineTeachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
              ))}
            </datalist>
            <p className="text-xs text-muted-foreground">등록된 온라인 선생 중 하나를 선택하세요.</p>
          </div>
          <div className="space-y-2">
            <Label>수업 구분</Label>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="classMode"
                  value="OFFLINE"
                  defaultChecked
                  onChange={() => setClassMode("OFFLINE")}
                />
                오프라인
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="classMode"
                  value="ONLINE"
                  onChange={() => setClassMode("ONLINE")}
                />
                온라인
              </label>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="grid gap-2">
              <Label htmlFor="parentName">학부모</Label>
              <Input id="parentName" name="parentName" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="parentContact">연락처</Label>
              <Input id="parentContact" name="parentContact" />
            </div>
          </div>
          {classMode === "OFFLINE" && (
            <div className="space-y-2 rounded-lg border p-3">
              <p className="text-sm font-medium">오프라인 수업 요일</p>
              <div className="grid grid-cols-4 gap-2 text-sm">
                {DAYS.map((day) => (
                  <label key={day.value} className="flex items-center gap-2 rounded-md border px-3 py-2">
                    <input type="checkbox" name="offlineDays" value={day.value} className="h-4 w-4" />
                    {day.label}
                  </label>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-2 rounded-lg border p-3">
            <p className="text-sm font-medium">온라인 수업</p>
            <div className="flex flex-col gap-2 md:flex-row">
              <select name="onlineDay" className="h-10 rounded-md border px-3 text-sm">
                <option value="">요일 선택</option>
                {DAYS.map((day) => (
                  <option key={day.value} value={day.value}>
                    {day.label}
                  </option>
                ))}
              </select>
              <select name="onlineTime" className="h-10 rounded-md border px-3 text-sm" defaultValue="19:00">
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
            <Label htmlFor="notes">메모</Label>
            <Textarea id="notes" name="notes" rows={3} placeholder="특이사항을 입력하세요." />
          </div>
          {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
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
