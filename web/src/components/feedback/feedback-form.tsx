"use client";

import { useActionState } from "react";

import { createFeedbackAction, type FeedbackState } from "@/app/(dashboard)/feedback/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: FeedbackState = {};

export function FeedbackForm() {
  const [state, formAction, pending] = useActionState(createFeedbackAction, initialState);
  return (
    <form action={formAction} className="grid gap-3 rounded-xl border p-4">
      <p className="text-sm font-semibold">피드백 작성</p>
      <div className="grid gap-2">
        <Label htmlFor="studentId">학생 ID</Label>
        <Input id="studentId" name="studentId" placeholder="student-01" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="content">내용</Label>
        <Textarea id="content" name="content" rows={4} required />
      </div>
      {state?.error && <p className="text-xs text-red-500">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "작성 중..." : "등록"}
      </Button>
    </form>
  );
}
