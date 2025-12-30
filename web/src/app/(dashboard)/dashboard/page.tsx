import { KpiCard } from "@/components/dashboard/kpi-card";
import { ListCard } from "@/components/dashboard/list-card";
import { ProgressDonut } from "@/components/dashboard/progress-donut";
import { Card, CardContent } from "@/components/ui/card";
import { getDashboardSnapshot } from "@/lib/queries";

export default async function DashboardPage() {
  const snapshot = await getDashboardSnapshot();
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-4">
        <KpiCard title="재원 학생" value={`${snapshot.counts.students}명`} subLabel="ACTIVE" />
        <KpiCard title="오프라인 선생" value={`${snapshot.counts.offlineTeachers}명`} />
        <KpiCard title="온라인 선생" value={`${snapshot.counts.onlineTeachers}명`} />
        <KpiCard title="결석 처리중" value={`${snapshot.counts.openAbsences}건`} trend={{ label: "미처리", value: `${snapshot.counts.openAbsences}`, positive: snapshot.counts.openAbsences === 0 }} />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card className="col-span-2">
          <CardContent className="flex items-center justify-around py-8">
            <ProgressDonut value={snapshot.attendanceRate} label="최근 2주 출석률" />
            <ProgressDonut value={snapshot.homeworkRate} label="숙제 완료율" />
          </CardContent>
        </Card>
        <ListCard
          title="업데이트된 학부모 리포트"
          emptyLabel="작성된 리포트가 없습니다."
          items={snapshot.latestReports.map((report) => ({
            id: report.id,
            title: `${report.studentName ?? "학생"} · ${report.weekId}`,
            description: `${report.progressNote}`,
            meta: `${report.homeworkRate}% 숙제 · ${report.teacherName ?? report.teacherId}`,
          }))}
        />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <ListCard
          title="다가오는 수업"
          emptyLabel="다가오는 수업이 없습니다."
          items={snapshot.upcomingSessions.map((session) => ({
            id: session.id,
            title: `${session.date} ${session.startTime} · ${session.classType}`,
            meta: session.roomName ?? (session.roomId ? session.roomId : "온라인"),
          }))}
        />
        <Card>
          <CardContent className="space-y-4 py-6">
            <p className="text-base font-semibold">주요 지표 요약</p>
            <div className="grid gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">주간 상담 완료</span>
                <span className="font-medium">8건</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">로직 테스트 제출</span>
                <span className="font-medium">12건</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">보강 확정</span>
                <span className="font-medium">3건</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
