"use client";

import { useActionState, useMemo, useState } from "react";

import { saveTeacherShiftAction, type ShiftFormState } from "@/app/(dashboard)/offline-shifts/actions";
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

export interface TeacherOption {
  id: string;
  name: string;
  roles: string[];
}

export interface ShiftValues {
  id?: string;
  teacherId?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  shiftType?: string;
}

const SHIFT_TYPES = [
  { value: "CARING", label: "케어링" },
  { value: "PRACTICAL", label: "실전" },
  { value: "LOGIC", label: "로직 테스트" },
  { value: "SUPPORT", label: "지원" },
];

const initialState: ShiftFormState = {};

interface ShiftDialogProps {
  teachers: TeacherOption[];
  title: string;
  description: string;
  triggerLabel: string;
  defaultValues?: ShiftValues;
  variant?: "default" | "outline";
  size?: "default" | "sm";
}

export function ShiftDialog({
  teachers,
  title,
  description,
  triggerLabel,
  defaultValues,
  variant = "default",
  size = "default",
}: ShiftDialogProps) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(async (_: ShiftFormState, formData: FormData) => {
    const result = await saveTeacherShiftAction(_, formData);
    if (result.success) setOpen(false);
    return result;
  }, initialState);

  const teacherOptions = useMemo(() => {
    if (teachers.length) return teachers;
    return [{ id: "", name: "등록된 오프라인 선생 없음", roles: [] }];
  }, [teachers]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size}>
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          {defaultValues?.id && <input type="hidden" name="id" value={defaultValues.id} />}
          <div className="grid gap-2">
            <Label htmlFor="teacherId">선생님</Label>
            <select
              id="teacherId"
              name="teacherId"
              defaultValue={defaultValues?.teacherId ?? teacherOptions[0]?.id}
              className="rounded-md border px-3 py-2 text-sm"
              required
            >
              {teacherOptions.map((teacher) => (
                <option key={teacher.id} value={teacher.id} disabled={!teacher.id}>
                  {teacher.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="shift-date">근무 일자</Label>
            <Input
              id="shift-date"
              name="date"
              type="date"
              defaultValue={defaultValues?.date}
              required
            />
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="shift-start">시작 시간</Label>
              <Input
                id="shift-start"
                name="startTime"
                type="time"
                step={300}
                defaultValue={defaultValues?.startTime}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="shift-end">종료 시간</Label>
              <Input
                id="shift-end"
                name="endTime"
                type="time"
                step={300}
                defaultValue={defaultValues?.endTime}
                required
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="shift-type">근무 구분</Label>
            <select
              id="shift-type"
              name="shiftType"
              defaultValue={defaultValues?.shiftType ?? SHIFT_TYPES[0].value}
              className="rounded-md border px-3 py-2 text-sm"
              required
            >
              {SHIFT_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={pending || !teachers.length}>
              {pending ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
