import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScheduleForm } from "@/components/students/schedule-form";
import { getStudentDetail, summarizeSchedule } from "@/lib/queries";
import { gradeNumberToLabel } from "@/lib/utils";

export default async function StudentDetailPage({ params }: { params: { id: string } }) {
  const detail = await getStudentDetail(params.id);
  if (!detail) notFound();
  const { student } = detail;
  const scheduleSummary = summarizeSchedule(detail.scheduleRules);
  const offlineDefaults = detail.scheduleRules
    .filter((rule) => rule.channel === "OFFLINE")
    .map((rule) => rule.dayOfWeek);
  const onlineRule = detail.scheduleRules.find((rule) => rule.channel === "ONLINE");
  const dayLabel = {
    MON: "월",
    TUE: "화",
    WED: "수",
    THU: "목",
    FRI: "금",
    SAT: "토",
    SUN: "일",
  } as Record<string, string>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{student.name}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">학년</p>
            <p className="text-lg font-semibold">{gradeNumberToLabel(student.gradeNumber)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">학교</p>
            <p className="text-lg font-semibold">{student.school ?? "-"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">태그</p>
            <p className="text-lg font-semibold">{student.tags.join(", ") || "-"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">수업 요일 요약</p>
            <p className="text-lg font-semibold">{scheduleSummary}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>현재 등록된 일정</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {detail.scheduleRules.length === 0 && <p className="text-muted-foreground">등록된 일정이 없습니다.</p>}
            {detail.scheduleRules.map((rule) => (
              <div key={rule.id} className="flex items-center justify-between rounded-md border px-3 py-2">
                <span>{rule.channel === "OFFLINE" ? "오프라인" : "온라인"}</span>
                <span>
                  {dayLabel[rule.dayOfWeek] ?? rule.dayOfWeek} {rule.startTime}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
        <ScheduleForm
          studentId={student.id}
          defaultOfflineDays={offlineDefaults}
          defaultOnlineDay={onlineRule?.dayOfWeek}
          defaultOnlineTime={onlineRule?.startTime}
        />
      </div>

      <Tabs defaultValue="attendance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="attendance">출결</TabsTrigger>
          <TabsTrigger value="homework">숙제</TabsTrigger>
          <TabsTrigger value="tests">시험</TabsTrigger>
          <TabsTrigger value="reports">리포트</TabsTrigger>
          <TabsTrigger value="feedback">피드백</TabsTrigger>
        </TabsList>
        <TabsContent value="attendance">
          <Card>
            <CardContent className="divide-y">
              {detail.attendanceTimeline.map((record) => (
                <div key={record.id} className="flex items-center justify-between py-3 text-sm">
                  <span>{record.sessionId}</span>
                  <span>{record.status}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="homework">
          <Card>
            <CardContent className="space-y-3">
              {detail.homeworkPlans.map((plan) => (
                <div key={plan.id} className="rounded-lg border p-3">
                  <p className="text-sm font-semibold">{plan.weekId}</p>
                  <p className="text-xs text-muted-foreground">
                    {detail.homeworkItems.filter((item) => item.planId === plan.id).length}개의 항목
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="tests">
          <Card>
            <CardContent className="space-y-3">
              {detail.tests.map((result) => (
                <div key={result.id} className="flex items-center justify-between text-sm">
                  <span>{result.testPaperId}</span>
                  <span>
                    {result.correct}/{result.total}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="reports">
          <Card>
            <CardContent className="space-y-3">
              {detail.reports.map((report) => (
                <div key={report.id} className="rounded-lg border p-3 text-sm">
                  <p className="font-semibold">{report.weekId}</p>
                  <p className="text-muted-foreground">{report.progressNote}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="feedback">
          <Card>
            <CardContent className="space-y-3">
              {detail.feedback.map((entry) => (
                <div key={entry.id} className="text-sm">
                  <p className="font-semibold">{entry.date}</p>
                  <p className="text-muted-foreground">{entry.content}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
