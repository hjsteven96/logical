"use client";

import { useMemo, useTransition } from "react";
import { format, parseISO } from "date-fns";
import { ko } from "date-fns/locale";
import { Trash2 } from "lucide-react";

import { deleteTeacherShiftAction } from "@/app/(dashboard)/offline-shifts/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShiftDialog, type TeacherOption } from "@/components/offline-shifts/shift-dialog";

interface ShiftItem {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherRoles: string[];
  date: string;
  startTime: string;
  endTime: string;
  shiftType: string;
}

interface Props {
  shifts: ShiftItem[];
  teachers: TeacherOption[];
}

const SHIFT_LABELS: Record<string, string> = {
  CARING: "케어링",
  PRACTICAL: "실전",
  LOGIC: "로직 테스트",
  SUPPORT: "지원",
};

export function OfflineShiftTable({ shifts, teachers }: Props) {
  const emptyState = !shifts.length;
  return (
    <Card>
      <CardContent className="pt-6">
        {emptyState ? (
          <p className="text-sm text-muted-foreground">해당 주에 등록된 오프라인 근무가 없습니다.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>근무일</TableHead>
                  <TableHead>선생님</TableHead>
                  <TableHead>시간</TableHead>
                  <TableHead>구분</TableHead>
                  <TableHead className="w-[140px] text-right">관리</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shifts.map((shift) => (
                  <TableRow key={shift.id}>
                    <TableCell className="font-medium">
                      {format(parseISO(shift.date), "MM월 dd일 (EEE)", { locale: ko })}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold">{shift.teacherName}</div>
                      <p className="text-xs text-muted-foreground">
                        {shift.teacherRoles.length ? shift.teacherRoles.join(", ") : "역할 미설정"}
                      </p>
                    </TableCell>
                    <TableCell>
                      {shift.startTime} - {shift.endTime}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{SHIFT_LABELS[shift.shiftType] ?? shift.shiftType}</Badge>
                    </TableCell>
                    <TableCell className="flex justify-end gap-2">
                      <ShiftDialog
                        teachers={teachers}
                        title="근무 수정"
                        description={`${shift.teacherName} 근무 정보를 수정합니다.`}
                        triggerLabel="수정"
                        variant="outline"
                        size="sm"
                        defaultValues={{
                          id: shift.id,
                          teacherId: shift.teacherId,
                          date: shift.date,
                          startTime: shift.startTime,
                          endTime: shift.endTime,
                          shiftType: shift.shiftType,
                        }}
                      />
                      <DeleteShiftButton id={shift.id} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DeleteShiftButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  const action = useMemo(
    () => async () => {
      startTransition(() => {
        void deleteTeacherShiftAction(id);
      });
    },
    [id],
  );
  return (
    <form action={action}>
      <Button
        variant="ghost"
        size="icon"
        type="submit"
        aria-label="근무 삭제"
        className="text-destructive"
        disabled={pending}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </form>
  );
}
