"use client";

import { useActionState, useState, useTransition } from "react";
import { X } from "lucide-react";

import {
  autoAssignTeachersAction,
  deleteTeacherShiftAction,
  saveTeacherShiftAction,
  type ShiftFormState,
} from "@/app/(dashboard)/offline-shifts/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TeacherOption {
  id: string;
  name: string;
}

interface AssignmentItem {
  id: string;
  teacherId: string;
  teacherName: string;
  shiftType: string;
  startTime: string;
  endTime: string;
}

interface RoomSlot {
  roomId: string;
  roomName: string;
  requiredTeachers: number;
  assignments: AssignmentItem[];
}

interface AssignmentDay {
  code: string;
  label: string;
  displayDate: string;
  date: string;
  isToday: boolean;
  rooms: RoomSlot[];
}

interface Props {
  days: AssignmentDay[];
  teacherOptions: TeacherOption[];
  weekStartISO: string;
}

interface DialogState {
  roomId: string;
  roomName: string;
  date: string;
  requiredTeachers: number;
  assignedCount: number;
}

const SHIFT_TYPES = [
  { value: "CARING", label: "케어링" },
  { value: "PRACTICAL", label: "실전" },
  { value: "LOGIC", label: "로직" },
  { value: "SUPPORT", label: "지원" },
];

const initialState: ShiftFormState = {};

export function RoomAssignmentsBoard({ days, teacherOptions, weekStartISO }: Props) {
  const [dialogState, setDialogState] = useState<DialogState | null>(null);
  const [isAutoAssigning, startAutoAssign] = useTransition();
  const [formState, formAction, pending] = useActionState(async (_: ShiftFormState, formData: FormData) => {
    const result = await saveTeacherShiftAction(_, formData);
    if (result.success) {
      setDialogState(null);
    }
    return result;
  }, initialState);

  const handleAutoAssign = () => {
    if (confirm("현재 주의 모든 근무를 자동 배정하시겠습니까? 기존 배정은 유지됩니다.")) {
      startAutoAssign(async () => {
        await autoAssignTeachersAction(weekStartISO);
      });
    }
  };

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={handleAutoAssign} disabled={isAutoAssigning}>
          {isAutoAssigning ? "자동 배정 중..." : "자동 배정"}
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-7">
        {days.map((day) => (
          <Card key={day.date} className={day.isToday ? "border-primary" : undefined}>
            <CardContent className="p-0">
              <div className="flex items-center justify-between border-b px-3 py-2 text-sm font-semibold">
                <span>
                  {day.label} ({day.displayDate})
                </span>
                {day.isToday && <Badge variant="secondary">오늘</Badge>}
              </div>
              <div className="space-y-3 p-3">
                {day.rooms.map((room) => {
                  const assignedCount = room.assignments.length;
                  const limitReached = assignedCount >= room.requiredTeachers;
                  return (
                    <div key={`${day.date}-${room.roomId}`} className="rounded-lg border p-3 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold">{room.roomName}</p>
                          <p className="text-xs text-muted-foreground">
                            배정 {assignedCount}/{room.requiredTeachers}명
                          </p>
                        </div>
                        <Button
                          size="xs"
                          variant="outline"
                          disabled={limitReached || !teacherOptions.length}
                          onClick={() =>
                            setDialogState({
                              roomId: room.roomId,
                              roomName: room.roomName,
                              date: day.date,
                              requiredTeachers: room.requiredTeachers,
                              assignedCount,
                            })
                          }
                        >
                          배정
                        </Button>
                      </div>
                      <div className="mt-3 space-y-2 text-xs">
                        {room.assignments.length === 0 && (
                          <p className="text-muted-foreground">배정된 선생님이 없습니다.</p>
                        )}
                        {room.assignments.map((assignment) => (
                          <div
                            key={assignment.id}
                            className="flex items-center justify-between rounded-md border bg-white px-2 py-2"
                          >
                            <div>
                              <p className="font-semibold">
                                {assignment.teacherName}
                                <span className="ml-2 text-xs font-normal text-muted-foreground">
                                  {SHIFT_TYPES.find((opt) => opt.value === assignment.shiftType)?.label ?? assignment.shiftType}
                                </span>
                              </p>
                            </div>
                            <DeleteAssignmentButton id={assignment.id} />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={Boolean(dialogState)} onOpenChange={(open) => (open ? null : setDialogState(null))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>선생님 배정</DialogTitle>
            <DialogDescription>
              {dialogState ? `${dialogState.roomName} · ${dialogState.date}` : "오프라인 근무를 추가합니다."}
            </DialogDescription>
          </DialogHeader>
          <form action={formAction} className="space-y-3">
            <input type="hidden" name="date" value={dialogState?.date ?? ""} />
            <input type="hidden" name="roomId" value={dialogState?.roomId ?? ""} />
            <div className="grid gap-2">
              <Label htmlFor="teacherId">선생님</Label>
              <select
                id="teacherId"
                name="teacherId"
                className="rounded-md border px-3 py-2 text-sm"
                defaultValue={teacherOptions[0]?.id ?? ""}
                required
              >
                {teacherOptions.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="startTime">시작 시간</Label>
                <Input id="startTime" name="startTime" type="time" step={300} defaultValue="16:00" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="endTime">종료 시간</Label>
                <Input id="endTime" name="endTime" type="time" step={300} defaultValue="21:00" required />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="shiftType">근무 구분</Label>
              <select
                id="shiftType"
                name="shiftType"
                className="rounded-md border px-3 py-2 text-sm"
                defaultValue={SHIFT_TYPES[0].value}
                required
              >
                {SHIFT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            {dialogState && (
              <p className="text-xs text-muted-foreground">
                현재 {dialogState.assignedCount}/{dialogState.requiredTeachers}명 배정됨
              </p>
            )}
            {formState?.error && <p className="text-sm text-red-500">{formState.error}</p>}
            <DialogFooter>
              <Button type="submit" disabled={pending || !teacherOptions.length}>
                {pending ? "저장 중..." : "저장"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DeleteAssignmentButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <form
      action={() => {
        startTransition(() => {
          void deleteTeacherShiftAction(id);
        });
      }}
    >
      <Button
        variant="ghost"
        size="icon"
        type="submit"
        aria-label="배정 삭제"
        className="text-destructive"
        disabled={pending}
      >
        <X className="h-3.5 w-3.5" />
      </Button>
    </form>
  );
}
