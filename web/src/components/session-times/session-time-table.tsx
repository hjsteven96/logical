"use client";

import { useActionState, useState } from "react";

import { deleteSessionTimeAction, updateSessionTimeAction } from "@/app/(dashboard)/session-times/actions";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useTransition } from "react";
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface SessionTimeItem {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}

interface FormState {
  error?: string;
  success?: boolean;
}

export function SessionTimeTable({ sessionTimes }: { sessionTimes: SessionTimeItem[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>세션명</TableHead>
          <TableHead>시작 시간</TableHead>
          <TableHead>종료 시간</TableHead>
          <TableHead className="w-[160px]">수정</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sessionTimes.map((item) => (
          <TableRow key={item.id}>
            <TableCell>{item.name}</TableCell>
            <TableCell>{item.startTime}</TableCell>
            <TableCell>{item.endTime}</TableCell>
            <TableCell className="flex gap-2">
              <EditSessionTimeDialog sessionTime={item} />
              <DeleteSessionTimeButton id={item.id} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const editInitialState: FormState = {};

function EditSessionTimeDialog({ sessionTime }: { sessionTime: SessionTimeItem }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (_: FormState, formData: FormData) => {
      const result = await updateSessionTimeAction(sessionTime.id, _, formData);
      if (result.success) setOpen(false);
      return result;
    },
    editInitialState,
  );
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          수정
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>세션 수정</DialogTitle>
          <DialogDescription>{sessionTime.name} 정보를 편집합니다.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          <div className="grid gap-2">
            <Label htmlFor={`session-name-${sessionTime.id}`}>세션명</Label>
            <Input id={`session-name-${sessionTime.id}`} name="name" defaultValue={sessionTime.name} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`session-start-${sessionTime.id}`}>시작 시간</Label>
            <Input
              id={`session-start-${sessionTime.id}`}
              name="startTime"
              type="time"
              defaultValue={sessionTime.startTime}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`session-end-${sessionTime.id}`}>종료 시간</Label>
            <Input
              id={`session-end-${sessionTime.id}`}
              name="endTime"
              type="time"
              defaultValue={sessionTime.endTime}
              required
            />
          </div>
          {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
          {state?.success && <p className="text-sm text-emerald-600">저장되었습니다.</p>}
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

function DeleteSessionTimeButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <form
      action={async () => {
        startTransition(() => {
          void deleteSessionTimeAction(id);
        });
      }}
    >
      <Button
        variant="ghost"
        size="sm"
        type="submit"
        aria-label="삭제"
        className="text-red-500"
        disabled={pending}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </form>
  );
}
