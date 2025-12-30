"use client";

import { useActionState } from "react";

import { createLogicResultAction, type LogicResultState } from "@/app/(dashboard)/tests/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: LogicResultState = {};

export function LogicResultForm() {
  const [state, formAction, pending] = useActionState(createLogicResultAction, initialState);
  return (
    <form action={formAction} className="grid gap-3 rounded-xl border p-4">
      <p className="text-sm font-semibold">로직 테스트 결과 기록</p>
      <div className="grid gap-2">
        <Label htmlFor="sessionId">세션 ID</Label>
        <Input id="sessionId" name="sessionId" placeholder="session-02" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="studentId">학생 ID</Label>
        <Input id="studentId" name="studentId" placeholder="student-02" required />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="grid gap-2">
          <Label htmlFor="homeworkCompletedCount">완료</Label>
          <Input id="homeworkCompletedCount" name="homeworkCompletedCount" type="number" defaultValue={0} min={0} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="homeworkTotalCount">총량</Label>
          <Input id="homeworkTotalCount" name="homeworkTotalCount" type="number" defaultValue={0} min={0} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="attendance">출결</Label>
        <Input id="attendance" name="attendance" placeholder="출석" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="summaryText">요약</Label>
        <Textarea id="summaryText" name="summaryText" required rows={3} />
      </div>
      {state?.error && <p className="text-xs text-red-500">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "저장 중..." : "등록"}
      </Button>
    </form>
  );
}
