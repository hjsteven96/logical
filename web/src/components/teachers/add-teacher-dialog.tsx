"use client";

import { useActionState, useState } from "react";

import { createTeacherAction } from "@/app/(dashboard)/teachers/actions";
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

interface TeacherFormState {
  error?: string;
  success?: boolean;
}

const initialState: TeacherFormState = {};

export function AddTeacherDialog() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(async (prev: TeacherFormState, formData: FormData) => {
    const result = await createTeacherAction(prev, formData);
    if (result.success) {
      setOpen(false);
    }
    return result;
  }, initialState);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>선생님 추가</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>선생님 신규 등록</DialogTitle>
          <DialogDescription>케어링/실전, 로직 테스트 겸임까지 설정 가능합니다.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">이름</Label>
            <Input id="name" name="name" required minLength={2} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">이메일</Label>
            <Input id="email" name="email" type="email" required placeholder="teacher@logical.com" />
            <p className="text-xs text-muted-foreground">임시 비밀번호는 logical123! 로 설정됩니다.</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">연락처</Label>
            <Input id="phone" name="phone" placeholder="010-0000-0000" required />
          </div>
          <div className="flex flex-col gap-3 rounded-lg border p-3">
            <span className="text-sm font-medium">근무 유형</span>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isOffline" name="isOffline" className="h-4 w-4" />
              <Label htmlFor="isOffline" className="text-sm font-normal">
                케어링/실전(오프라인)
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isOnline" name="isOnline" className="h-4 w-4" />
              <Label htmlFor="isOnline" className="text-sm font-normal">
                로직 테스트(온라인)
              </Label>
            </div>
          </div>
          {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "등록 중..." : "저장"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
