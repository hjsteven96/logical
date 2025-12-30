import { LogicResultForm } from "@/components/tests/logic-result-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getLogicResults, getTestsOverview } from "@/lib/queries";

export default async function TestsPage() {
  const [tests, logicResults] = await Promise.all([getTestsOverview(), getLogicResults()]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">테스트 · 체크리스트</h1>
        <p className="text-sm text-muted-foreground">실전 및 로직 테스트 결과를 관리합니다.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>실전 테스트 결과</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>학생</TableHead>
                <TableHead>시험지</TableHead>
                <TableHead>정답수</TableHead>
                <TableHead>난이도</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tests.map((result) => (
                <TableRow key={result.id}>
                  <TableCell>{result.student?.name ?? result.paper?.studentId}</TableCell>
                  <TableCell>{result.template?.name ?? result.paper?.templateId}</TableCell>
                  <TableCell>
                    {result.correct}/{result.total}
                  </TableCell>
                  <TableCell>{result.difficulty}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <section className="grid gap-4 md:grid-cols-[2fr,1fr]">
        <Card>
          <CardHeader>
            <CardTitle>로직 테스트 요약</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {logicResults.map((entry) => (
              <div key={entry.id} className="rounded-lg border p-3 text-sm">
                <p className="font-semibold">{entry.student?.name ?? entry.studentId}</p>
                <p className="text-muted-foreground">{entry.summaryText}</p>
                <p className="text-xs text-slate-500">
                  숙제 {entry.homeworkCompletedCount}/{entry.homeworkTotalCount} · {entry.attendance}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
        <LogicResultForm />
      </section>
    </div>
  );
}
