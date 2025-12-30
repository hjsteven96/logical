"use client";

import { useActionState } from "react";

import { createHomeworkPlanAction, type HomeworkState } from "@/app/(dashboard)/homework/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: HomeworkState = {};

export function AddHomeworkPlanForm() {
  const [state, formAction, pending] = useActionState(createHomeworkPlanAction, initialState);
  return (
    <form action={formAction} className="grid gap-3 rounded-xl border p-4">
      <p className="text-sm font-semibold">주간 계획 추가</p>
      <div className="grid gap-2">
        <Label htmlFor="studentId">학생 ID</Label>
        <Input id="studentId" name="studentId" placeholder="student-01" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="weekId">주차 (예: 2024-W47)</Label>
        <Input id="weekId" name="weekId" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="totalLines">총 항목 수</Label>
        <Input id="totalLines" name="totalLines" type="number" defaultValue={5} min={1} max={30} required />
      </div>
      {state?.error && <p className="text-xs text-red-500">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "등록 중..." : "추가"}
      </Button>
    </form>
  );
}
