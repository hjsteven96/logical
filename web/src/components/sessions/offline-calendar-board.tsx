"use client";

import { useEffect, useMemo, useState, useTransition, type DragEvent } from "react";
import { useRouter } from "next/navigation";

import { moveOfflineScheduleAction, updateScheduleOverrideReasonAction } from "@/app/(dashboard)/sessions/actions";
import { StudentDayCard } from "@/components/sessions/student-day-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type AttendanceStatus = "PRESENT" | "LATE" | "ABSENT" | undefined;
type HomeworkStatus = "DONE" | "MISSING" | undefined;

export type CalendarEntry = {
  studentId: string;
  name: string;
  gradeNumber: number;
  school?: string | null;
  dayOfWeek: string;
  originalDayOfWeek: string;
  startTime?: string;
  endTime?: string;
  date: string;
  attendanceStatus?: AttendanceStatus;
  homeworkStatus?: HomeworkStatus;
  questionCount?: number;
  absenceReason?: string | null;
  isRescheduled?: boolean;
  rescheduleReason?: string | null;
  overrideId?: string | null;
  roomId?: string | null;
  roomName?: string | null;
};

interface RoomTeacher {
  id: string;
  teacherName: string;
  shiftType: string;
  startTime: string;
  endTime: string;
}

export interface RoomColumn {
  roomId: string;
  roomName: string;
  capacity: number;
  entries: CalendarEntry[];
  teachers: RoomTeacher[];
}

export interface DayColumn {
  code: string;
  label: string;
  displayDate: string;
  date: string;
  isToday: boolean;
  rooms: RoomColumn[];
}

interface OfflineCalendarBoardProps {
  weekStartISO: string;
  days: DayColumn[];
  isTeacherView?: boolean;
  teacherAssignedRooms?: Set<string>;
  teacherAssignedDates?: Set<string>;
}

interface DragPayload {
  studentId: string;
  studentName: string;
  originalDayOfWeek: string;
  currentDayOfWeek: string;
  roomId?: string | null;
  overrideId?: string | null;
  rescheduleReason?: string | null;
}

interface PendingMove extends DragPayload {
  targetDayOfWeek: string;
  targetDate: string;
  targetLabel: string;
  currentLabel: string;
  targetRoomId: string;
}

interface EditReasonState {
  overrideId: string;
  studentName: string;
  reason: string;
  dayLabel: string;
}

interface ToastMessage {
  message: string;
}

export function OfflineCalendarBoard({
  weekStartISO,
  days,
  isTeacherView = false,
  teacherAssignedRooms,
  teacherAssignedDates
}: OfflineCalendarBoardProps) {
  const router = useRouter();
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<DragPayload | null>(null);
  const [pendingMove, setPendingMove] = useState<PendingMove | null>(null);
  const [moveReason, setMoveReason] = useState("");
  const [moveDate, setMoveDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [moveError, setMoveError] = useState<string | null>(null);
  const [editState, setEditState] = useState<EditReasonState | null>(null);
  const [editReason, setEditReason] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isMovePending, startMoveTransition] = useTransition();
  const [isReasonPending, startReasonTransition] = useTransition();

  const labelByCode = useMemo(
    () => new Map(days.map((day) => [day.code, `${day.label} (${day.displayDate})`])),
    [days],
  );
  const labelByDate = useMemo(
    () => new Map(days.map((day) => [day.date, `${day.label} (${day.displayDate})`])),
    [days],
  );
  const dayCodeByDate = useMemo(
    () => new Map(days.map((day) => [day.date, day.code])),
    [days],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => {
    setToast({ message });
  };

  const handleDragStart = (event: DragEvent<HTMLDivElement>, entry: CalendarEntry, dayCode: string) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", entry.studentId);
    const payload: DragPayload = {
      studentId: entry.studentId,
      studentName: entry.name,
      originalDayOfWeek: entry.originalDayOfWeek ?? entry.dayOfWeek,
      currentDayOfWeek: dayCode,
      roomId: entry.roomId,
      overrideId: entry.overrideId ?? null,
      rescheduleReason: entry.rescheduleReason ?? null,
    };
    setActiveDrag(payload);
    setMoveError(null);
  };

  const handleDrop = (day: DayColumn, room: RoomColumn) => {
    if (!activeDrag) return;
    const sameDay = activeDrag.currentDayOfWeek === day.code;
    const sameRoom = activeDrag.roomId === room.roomId;
    if (sameDay && sameRoom) {
      setActiveDrag(null);
      setDropTarget(null);
      return;
    }
    const alreadyThere = room.entries.some((entry) => entry.studentId === activeDrag.studentId);
    const limit = Number.isFinite(room.capacity) ? room.capacity : Infinity;
    if (!alreadyThere && room.entries.length >= limit) {
      showToast(`${room.roomName} 정원을 초과했습니다.`);
      setActiveDrag(null);
      setDropTarget(null);
      return;
    }
    const payload: PendingMove = {
      ...activeDrag,
      targetDayOfWeek: day.code,
      targetDate: day.date,
      targetLabel: labelByCode.get(day.code) ?? `${day.label} (${day.displayDate})`,
      currentLabel: labelByCode.get(activeDrag.currentDayOfWeek) ?? activeDrag.currentDayOfWeek,
      targetRoomId: room.roomId,
    };

    if (sameDay && !sameRoom) {
      setActiveDrag(null);
      setDropTarget(null);
      startMoveTransition(async () => {
        const result = await moveOfflineScheduleAction({
          studentId: payload.studentId,
          weekStartDate: weekStartISO,
          originalDayOfWeek: payload.originalDayOfWeek,
          targetDayOfWeek: payload.targetDayOfWeek,
          targetDate: payload.targetDate,
          reason: "",
          overrideId: payload.overrideId,
          targetRoomId: payload.targetRoomId,
        });
        if (result?.error) {
          showToast(result.error);
          return;
        }
        router.refresh();
      });
      return;
    }

    setPendingMove(payload);
    setMoveReason(activeDrag.rescheduleReason ?? "");
    setMoveDate(payload.targetDate);
    setShowDatePicker(false);
    setMoveError(null);
    setActiveDrag(null);
    setDropTarget(null);
  };

  const closeMoveDialog = () => {
    setPendingMove(null);
    setMoveReason("");
    setMoveDate("");
    setShowDatePicker(false);
    setMoveError(null);
  };

  const confirmMove = () => {
    if (!pendingMove) return;
    startMoveTransition(async () => {
      try {
        const result = await moveOfflineScheduleAction({
          studentId: pendingMove.studentId,
          weekStartDate: weekStartISO,
          originalDayOfWeek: pendingMove.originalDayOfWeek,
          targetDayOfWeek: pendingMove.targetDayOfWeek,
          targetDate: pendingMove.targetDate,
          reason: moveReason,
          overrideId: pendingMove.overrideId,
          targetRoomId: pendingMove.targetRoomId,
        });
        if (result?.error) {
          setMoveError(result.error);
          return;
        }
        closeMoveDialog();
        router.refresh();
      } catch (error) {
        console.error(error);
        setMoveError("일정 변경 중 오류가 발생했습니다.");
      }
    });
  };

  const openDateChange = (entry: CalendarEntry, dayCode: string, roomId?: string | null) => {
    const targetLabel = labelByDate.get(entry.date) ?? labelByCode.get(dayCode) ?? dayCode;
    const payload: PendingMove = {
      studentId: entry.studentId,
      studentName: entry.name,
      originalDayOfWeek: entry.originalDayOfWeek ?? entry.dayOfWeek,
      currentDayOfWeek: entry.dayOfWeek,
      roomId: entry.roomId ?? roomId ?? null,
      overrideId: entry.overrideId ?? null,
      rescheduleReason: entry.rescheduleReason ?? null,
      targetDayOfWeek: entry.dayOfWeek,
      targetDate: entry.date,
      targetLabel,
      currentLabel: labelByCode.get(entry.dayOfWeek) ?? entry.dayOfWeek,
      targetRoomId: entry.roomId ?? roomId ?? "",
    };
    setPendingMove(payload);
    setMoveReason(entry.rescheduleReason ?? "");
    setMoveDate(entry.date);
    setShowDatePicker(true);
    setMoveError(null);
  };

  const handleMoveDateChange = (value: string) => {
    setMoveDate(value);
    if (!pendingMove) return;
    const nextDayCode = dayCodeByDate.get(value) ?? pendingMove.targetDayOfWeek;
    const nextLabel = labelByDate.get(value) ?? labelByCode.get(nextDayCode) ?? value;
    setPendingMove({
      ...pendingMove,
      targetDate: value,
      targetDayOfWeek: nextDayCode,
      targetLabel: nextLabel,
    });
  };

  const openReasonEditor = (entry: CalendarEntry, dayCode: string) => {
    if (!entry.overrideId) return;
    setEditState({
      overrideId: entry.overrideId,
      studentName: entry.name,
      dayLabel: labelByCode.get(dayCode) ?? dayCode,
      reason: entry.rescheduleReason ?? "",
    });
    setEditReason(entry.rescheduleReason ?? "");
    setEditError(null);
  };

  const closeEditDialog = () => {
    setEditState(null);
    setEditReason("");
    setEditError(null);
  };

  const saveReason = () => {
    if (!editState) return;
    startReasonTransition(async () => {
      try {
        await updateScheduleOverrideReasonAction(editState.overrideId, editReason);
        closeEditDialog();
        router.refresh();
      } catch (error) {
        console.error(error);
        setEditError("사유 저장에 실패했습니다.");
      }
    });
  };

  return (
    <>
      <div className="grid gap-0 md:grid-cols-7">
        {days.map((day, index) => (
          <div
            key={day.code}
            className={cn(
              "min-w-0 border-l border-border px-0",
              index === 0 && "border-l-0",
            )}
          >
            <div className="p-0">
              <div className="flex items-center justify-between border-b px-3 py-2 text-sm font-semibold">
                <span>
                  {day.label} ({day.displayDate})
                </span>
                {day.isToday && <Badge variant="secondary">오늘</Badge>}
              </div>
              <div className="space-y-3 px-0 py-3">
                {day.rooms.map((room) => {
                  const targetKey = `${day.code}-${room.roomId}`;
                  const isTarget = dropTarget === targetKey;
                  const isAssignedToTeacher = isTeacherView
                    ? (teacherAssignedDates?.has(day.date) && teacherAssignedRooms?.has(room.roomId))
                    : true;
                  return (
                    <div
                      key={targetKey}
                      className={cn(
                        "rounded-lg border bg-white p-1.5 text-sm transition",
                        isTarget && "border-primary bg-primary/5",
                        !isAssignedToTeacher && "bg-gray-50 opacity-60",
                      )}
                      onDragOver={(event) => {
                        if (!activeDrag || !isAssignedToTeacher) {
                          event.dataTransfer.dropEffect = "none";
                          return;
                        }
                        event.preventDefault();
                        event.dataTransfer.dropEffect = "move";
                        setDropTarget(targetKey);
                      }}
                      onDragLeave={(event) => {
                        const related = event.relatedTarget as Node | null;
                        if (!related || !(event.currentTarget as HTMLElement).contains(related)) {
                          setDropTarget(null);
                        }
                      }}
                        onDrop={(event) => {
                          event.preventDefault();
                          handleDrop(day, room);
                        }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold">{room.roomName}</p>
                          <p className="text-xs text-muted-foreground">
                            배정 {room.entries.length}
                            {Number.isFinite(room.capacity) ? `/${room.capacity}` : ""}명
                          </p>
                          {room.teachers.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1 text-[11px]">
                              {room.teachers.map((teacher) => (
                                <Badge
                                  key={teacher.id}
                                  variant="outline"
                                  className="border-dashed text-[11px] text-muted-foreground"
                                >
                                  {teacher.teacherName}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 space-y-2 text-xs">
                        {room.entries.length === 0 && (
                          <p className="text-muted-foreground">
                            {!isAssignedToTeacher ? "배정된 수업이 아닙니다." : "배정된 학생이 없습니다."}
                          </p>
                        )}
                        {room.entries
                          .slice()
                          .sort((a, b) => a.name.localeCompare(b.name))
                          .map((entry) => (
                            <StudentDayCard
                              key={`${entry.studentId}-${entry.dayOfWeek}-${entry.date}`}
                              studentId={entry.studentId}
                              dayOfWeek={entry.dayOfWeek}
                              date={entry.date}
                              name={entry.name}
                              school={entry.school}
                              gradeNumber={entry.gradeNumber}
                              startTime={entry.startTime}
                              endTime={entry.endTime}
                              attendanceStatus={entry.attendanceStatus}
                              absenceReason={entry.absenceReason ?? null}
                              isRescheduled={entry.isRescheduled}
                              rescheduleReason={entry.rescheduleReason}
                              roomName={room.roomName}
                              draggable
                              onDragStart={(event) => handleDragStart(event, entry, day.code)}
                              onDragEnd={() => {
                                setDropTarget(null);
                                setActiveDrag(null);
                              }}
                              onRequestReasonEdit={
                                entry.rescheduleReason ? () => openReasonEditor(entry, day.code) : undefined
                              }
                              onRequestDateChange={() => openDateChange(entry, day.code, room.roomId)}
                            />
                          ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={Boolean(pendingMove)} onOpenChange={(open) => (open ? null : closeMoveDialog())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>일정 이동</DialogTitle>
            <DialogDescription>
              {pendingMove
                ? `${pendingMove.studentName} 학생의 일정을 ${pendingMove.currentLabel} → ${pendingMove.targetLabel} 로 이동합니다.`
                : "일정을 이동합니다."}
            </DialogDescription>
          </DialogHeader>
          {showDatePicker && (
            <div className="space-y-2">
              <label className="text-sm font-medium">이동 날짜</label>
              <Input
                type="date"
                value={moveDate}
                min={days[0]?.date}
                max={days[days.length - 1]?.date}
                onChange={(event) => handleMoveDateChange(event.target.value)}
              />
            </div>
          )}
          <div className="space-y-2">
            <label className="text-sm font-medium">사유 (선택)</label>
            <Textarea
              value={moveReason}
              onChange={(event) => setMoveReason(event.target.value)}
              placeholder="변경 사유를 입력하세요."
            />
            {moveError && <p className="text-sm text-destructive">{moveError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeMoveDialog} disabled={isMovePending}>
              취소
            </Button>
            <Button onClick={confirmMove} disabled={isMovePending}>
              {isMovePending ? "저장 중..." : "확인"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(editState)} onOpenChange={(open) => (open ? null : closeEditDialog())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>사유 확인</DialogTitle>
            <DialogDescription>
              {editState ? `${editState.studentName} · ${editState.dayLabel}` : "변경 사유를 확인합니다."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-sm font-medium">사유</label>
            <Textarea
              value={editReason}
              onChange={(event) => setEditReason(event.target.value)}
              placeholder="변경 사유를 입력하세요."
            />
            {editError && <p className="text-sm text-destructive">{editError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeEditDialog} disabled={isReasonPending}>
              닫기
            </Button>
            <Button onClick={saveReason} disabled={isReasonPending}>
              {isReasonPending ? "저장 중..." : "수정"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-md bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast.message}
        </div>
      )}
    </>
  );
}
