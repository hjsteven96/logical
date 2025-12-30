"use client";

import { useMemo, useState, type ReactNode } from "react";

import type { StudentOverview } from "@/lib/queries";
import { gradeNumberToLabel } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EditStudentDialog } from "@/components/students/edit-student-dialog";
import { Pencil } from "lucide-react";

interface TeacherOption {
  id: string;
  name: string;
  email?: string | null;
}

interface Props {
  data: StudentOverview[];
  onlineTeachers: TeacherOption[];
  summaryLabel?: string;
  actionSlot?: ReactNode;
}

export function StudentTable({ data, onlineTeachers, summaryLabel, actionSlot }: Props) {
  const [keyword, setKeyword] = useState("");
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const gradeOptions = useMemo(
    () => Array.from(new Set(data.map((student) => student.gradeNumber))).sort(),
    [data],
  );

  const filtered = useMemo(() => {
    return data.filter((student) => {
      const matchKeyword = keyword
        ? student.name.includes(keyword) || student.tags.some((tag) => tag.includes(keyword))
        : true;
      const matchGrade = gradeFilter === "all" || student.gradeNumber === Number(gradeFilter);
      const matchStatus = statusFilter === "all" || student.status === statusFilter;
      return matchKeyword && matchGrade && matchStatus;
    });
  }, [data, gradeFilter, keyword, statusFilter]);

  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:gap-3">
          {summaryLabel && <p className="text-sm text-muted-foreground">{summaryLabel}</p>}
          <Input
            placeholder="이름/태그 검색"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            className="md:max-w-xs"
          />
          <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center md:gap-2">
            <Select value={gradeFilter} onValueChange={setGradeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="학년" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 학년</SelectItem>
                {gradeOptions.map((grade) => (
                  <SelectItem key={grade} value={String(grade)}>
                    {gradeNumberToLabel(grade)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="상태" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 상태</SelectItem>
                <SelectItem value="ACTIVE">재원</SelectItem>
                <SelectItem value="PAUSED">휴원</SelectItem>
                <SelectItem value="WITHDRAWN">퇴원</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {actionSlot && <div className="md:ml-auto">{actionSlot}</div>}
        </div>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>학생</TableHead>
                <TableHead>학년</TableHead>
                <TableHead>상태</TableHead>
                <TableHead>구분</TableHead>
                <TableHead>오프라인 요일</TableHead>
              <TableHead>온라인 요일</TableHead>
              <TableHead className="text-right">수정</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">
                    <EditStudentDialog student={student} onlineTeachers={onlineTeachers} />
                  </TableCell>
                  <TableCell>{gradeNumberToLabel(student.gradeNumber)}</TableCell>
                  <TableCell>
                    {student.status === "ACTIVE" ? "재원" : student.status === "PAUSED" ? "휴원" : "퇴원"}
                  </TableCell>
                  <TableCell>{student.classMode === "ONLINE" ? "온라인" : "오프라인"}</TableCell>
                  <TableCell>{student.offlineScheduleLabel}</TableCell>
                  <TableCell>{student.onlineScheduleLabel}</TableCell>
                  <TableCell className="text-right">
                    <EditStudentDialog student={student} onlineTeachers={onlineTeachers}>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`${student.name} 정보 수정`}
                        className="h-8 w-8"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </EditStudentDialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
