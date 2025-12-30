"use client";

import { useState, useTransition, type DragEvent } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { markNoShowAction } from "@/app/(dashboard)/sessions/actions";
import { cn, gradeNumberToLabel } from "@/lib/utils";
import { Info, MoreHorizontal } from "lucide-react";

interface StudentDayCardProps {
    studentId: string;
    dayOfWeek: string;
    date: string;
    name: string;
    school?: string | null;
    gradeNumber: number;
    startTime?: string;
    endTime?: string;
    attendanceStatus?: "PRESENT" | "LATE" | "ABSENT";
    absenceReason?: string | null;
    isRescheduled?: boolean;
    rescheduleReason?: string | null;
    roomName?: string | null;
    draggable?: boolean;
    onDragStart?: (event: DragEvent<HTMLDivElement>) => void;
    onDragEnd?: () => void;
    onRequestReasonEdit?: () => void;
    onRequestDateChange?: () => void;
}

export function StudentDayCard(props: StudentDayCardProps) {
    const {
        studentId,
        dayOfWeek,
        date,
        name,
        school,
        gradeNumber,
        startTime,
        endTime,
        attendanceStatus,
        absenceReason,
        isRescheduled,
        rescheduleReason,
        roomName,
        draggable = false,
        onDragStart,
        onDragEnd,
        onRequestReasonEdit,
        onRequestDateChange,
    } = props;
    const router = useRouter();
    const [absenceOpen, setAbsenceOpen] = useState(false);
    const [absenceReasonInput, setAbsenceReasonInput] = useState(absenceReason ?? "");
    const [absenceError, setAbsenceError] = useState<string | null>(null);
    const [isSubmitting, startTransition] = useTransition();

    const schoolLabel = school
        ? school.replace(/고등학교/g, "고")
        : "학교 미입력";
    const gradeLabel = school?.includes("고등학교")
        ? gradeNumberToLabel(gradeNumber).replace(/^고/, "")
        : gradeNumberToLabel(gradeNumber);
    const isAbsent = attendanceStatus === "ABSENT";

    const openNoShowDialog = () => {
        setAbsenceReasonInput(absenceReason ?? "");
        setAbsenceError(null);
        setAbsenceOpen(true);
    };

    const submitNoShow = () => {
        const reason = absenceReasonInput.trim();
        if (!reason) {
            setAbsenceError("미등원 사유를 입력해주세요.");
            return;
        }
        startTransition(async () => {
            const result = await markNoShowAction({
                studentId,
                date,
                dayOfWeek,
                reason,
            });
            if (result?.error) {
                setAbsenceError(result.error);
                return;
            }
            setAbsenceOpen(false);
            setAbsenceError(null);
            router.refresh();
        });
    };

    return (
        <div
            className={cn(
                "space-y-1 rounded-md border bg-white p-1 text-[12px] shadow-sm transition-colors",
                draggable && "cursor-grab active:cursor-grabbing",
                isRescheduled && !isAbsent && "border-amber-300 bg-amber-50",
                isAbsent && "border-gray-200 bg-gray-100 text-muted-foreground"
            )}
            draggable={draggable}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-nowrap items-baseline gap-x-2">
                        <p className={cn("text-sm font-semibold", isAbsent && "text-muted-foreground")}>
                            {name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                            {schoolLabel} · {gradeLabel}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    {rescheduleReason && onRequestReasonEdit && (
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={onRequestReasonEdit}
                            className="h-6 w-6 shrink-0 rounded-full text-muted-foreground"
                            aria-label="사유 확인"
                        >
                            <Info className="h-4 w-4" />
                        </Button>
                    )}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="h-6 w-6 shrink-0 rounded-full text-muted-foreground"
                                aria-label="더보기"
                            >
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={openNoShowDialog}>미등원 처리</DropdownMenuItem>
                            <DropdownMenuItem onSelect={onRequestDateChange} disabled={!onRequestDateChange}>
                                날짜 변경
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
            <Dialog open={absenceOpen} onOpenChange={setAbsenceOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>미등원 처리</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">미등원 사유</label>
                        <Textarea
                            value={absenceReasonInput}
                            onChange={(event) => setAbsenceReasonInput(event.target.value)}
                            placeholder="사유를 입력하세요."
                        />
                        {absenceError && <p className="text-sm text-destructive">{absenceError}</p>}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAbsenceOpen(false)} disabled={isSubmitting}>
                            취소
                        </Button>
                        <Button onClick={submitNoShow} disabled={isSubmitting}>
                            {isSubmitting ? "저장 중..." : "완료"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
