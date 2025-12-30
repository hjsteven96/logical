"use client";

import { useActionState } from "react";

import { upsertReportAction, type ReportState } from "@/app/(dashboard)/reports/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const initialState: ReportState = {};

export function ReportForm() {
  const [state, formAction, pending] = useActionState(upsertReportAction, initialState);
  return (
    <form action={formAction} className="grid gap-3 rounded-xl border p-4">
      <p className="text-sm font-semibold">리포트 작성</p>
      <div className="grid gap-2">
        <Label htmlFor="studentId">학생 ID</Label>
        <Input id="studentId" name="studentId" placeholder="student-01" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="weekId">주차</Label>
        <Input id="weekId" name="weekId" placeholder="2024-W47" required />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="grid gap-2">
          <Label htmlFor="attendanceRate">출결%</Label>
          <Input id="attendanceRate" name="attendanceRate" type="number" min={0} max={100} defaultValue={100} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="homeworkRate">숙제%</Label>
          <Input id="homeworkRate" name="homeworkRate" type="number" min={0} max={100} defaultValue={80} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="progressNote">2줄 요약</Label>
        <Textarea id="progressNote" name="progressNote" rows={2} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="detail">상세</Label>
        <Textarea id="detail" name="detail" rows={3} required />
      </div>
      <div className="grid gap-2">
        <Label>상태</Label>
        <Select name="status" defaultValue="DRAFT">
          <SelectTrigger>
            <SelectValue placeholder="상태" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="DRAFT">작성중</SelectItem>
            <SelectItem value="SCHEDULED">발송 예약</SelectItem>
            <SelectItem value="SENT">발송 완료</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {state?.error && <p className="text-xs text-red-500">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "발송 준비..." : "저장"}
      </Button>
    </form>
  );
}
