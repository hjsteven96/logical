import { FeedbackForm } from "@/components/feedback/feedback-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getFeedbackOverview } from "@/lib/queries";

export default async function FeedbackPage() {
  const { feedback, evaluations } = await getFeedbackOverview();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">피드백 · 선생 평가</h1>
        <p className="text-sm text-muted-foreground">학생 메모와 월간 평가를 관리합니다.</p>
      </div>
      <section className="grid gap-4 md:grid-cols-[2fr,1fr]">
        <Card>
          <CardHeader>
            <CardTitle>학생 피드백</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {feedback.map((entry) => (
              <div key={entry.id} className="rounded-xl border p-3 text-sm">
                <p className="font-semibold">{entry.student?.name ?? entry.studentId}</p>
                <p className="text-muted-foreground">{entry.content}</p>
                <p className="text-xs text-slate-500">{entry.date} · {entry.teacher?.name ?? entry.teacherId}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <FeedbackForm />
      </section>
      <Card>
        <CardHeader>
          <CardTitle>선생 평가 지표</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {evaluations.map((evaluation) => (
            <div key={evaluation.id} className="rounded-xl border px-4 py-3 text-sm">
              <p className="font-semibold">{evaluation.teacher?.name ?? evaluation.teacherId}</p>
              <p className="text-muted-foreground">평점 {evaluation.score}</p>
              <p className="text-xs text-slate-500">{evaluation.comment}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
