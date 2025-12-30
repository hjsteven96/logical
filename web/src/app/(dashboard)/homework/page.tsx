import { AddHomeworkItemForm } from "@/components/homework/add-item-form";
import { AddHomeworkPlanForm } from "@/components/homework/add-plan-form";
import { HomeworkBoard } from "@/components/homework/homework-board";
import { getHomeworkBoard } from "@/lib/queries";

export default async function HomeworkPage() {
  const entries = await getHomeworkBoard();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">숙제 · 진도 현황</h1>
        <p className="text-sm text-muted-foreground">주차별 숙제 계획과 실적을 확인하세요.</p>
      </div>
      <HomeworkBoard entries={entries} />
      <div className="grid gap-4 md:grid-cols-2">
        <AddHomeworkPlanForm />
        <AddHomeworkItemForm />
      </div>
    </div>
  );
}
