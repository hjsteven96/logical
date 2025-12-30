"use client";

import { useActionState } from "react";

import { createHomeworkItemAction, type HomeworkState } from "@/app/(dashboard)/homework/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: HomeworkState = {};

export function AddHomeworkItemForm() {
  const [state, formAction, pending] = useActionState(createHomeworkItemAction, initialState);
  return (
    <form action={formAction} className="grid gap-3 rounded-xl border p-4">
      <p className="text-sm font-semibold">개별 숙제 항목</p>
      <div className="grid gap-2">
        <Label htmlFor="planId">Plan ID</Label>
        <Input id="planId" name="planId" placeholder="hw-plan-01" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="date">날짜</Label>
        <Input id="date" name="date" type="date" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="type">유형</Label>
        <Input id="type" name="type" placeholder="영상" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="lessonUnitId">진도 (선택)</Label>
        <Input id="lessonUnitId" name="lessonUnitId" placeholder="lesson-01" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">설명</Label>
        <Input id="description" name="description" />
      </div>
      {state?.error && <p className="text-xs text-red-500">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "저장 중..." : "추가"}
      </Button>
    </form>
  );
}
