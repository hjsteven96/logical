import { ReportForm } from "@/components/reports/report-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getReportsOverview } from "@/lib/queries";

export default async function ReportsPage() {
  const reports = await getReportsOverview();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">학부모 리포트 & 공지</h1>
        <p className="text-sm text-muted-foreground">주차별 레포트 작성과 발송 현황</p>
      </div>
      <section className="grid gap-4 md:grid-cols-[2fr,1fr]">
        <Card>
          <CardHeader>
            <CardTitle>리포트 리스트</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {reports.map((report) => (
              <div key={report.id} className="rounded-xl border p-3">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{report.student?.name ?? report.studentId}</p>
                  <Badge variant={report.status === "SENT" ? "secondary" : "outline"}>{report.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{report.weekId} · {report.progressNote}</p>
                <p className="text-xs text-slate-500">작성자 {report.teacher?.name ?? report.teacherId}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <ReportForm />
      </section>
    </div>
  );
}
