"use client";

import { useActionState, useState } from "react";

import { createSessionTimeAction } from "@/app/(dashboard)/session-times/actions";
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

interface FormState {
  error?: string;
  success?: boolean;
}

const initialState: FormState = {};

export function AddSessionTimeDialog() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(async (_: FormState, formData: FormData) => {
    const result = await createSessionTimeAction(_, formData);
    if (result.success) setOpen(false);
    return result;
  }, initialState);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>수업 시간 추가</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>수업 시간 추가</DialogTitle>
          <DialogDescription>세션명을 입력하고 시작/종료 시간을 설정합니다.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          <div className="grid gap-2">
            <Label htmlFor="name">세션명</Label>
            <Input id="name" name="name" required placeholder="예: 오후 세션" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="startTime">시작 시간</Label>
            <Input id="startTime" name="startTime" type="time" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="endTime">종료 시간</Label>
            <Input id="endTime" name="endTime" type="time" required />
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
