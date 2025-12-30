import { AddSessionTimeDialog } from "@/components/session-times/add-session-time-dialog";
import { SessionTimeTable } from "@/components/session-times/session-time-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { readDb } from "@/lib/data-access";

export default async function SessionTimesPage() {
  await requireUser("SUPER");
  const db = await readDb();
  const sessionTimes = db.sessionTimes;
  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-semibold">수업 시간 관리</h1>
          <p className="text-sm text-muted-foreground">세션명과 시작/종료 시간을 관리하세요.</p>
        </div>
        <AddSessionTimeDialog />
      </section>
      <Card>
        <CardHeader>
          <CardTitle>등록된 수업 시간</CardTitle>
        </CardHeader>
        <CardContent>
          <SessionTimeTable sessionTimes={sessionTimes} />
        </CardContent>
      </Card>
    </div>
  );
}
