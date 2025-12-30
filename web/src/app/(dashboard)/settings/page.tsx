import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { readDb } from "@/lib/data-access";

export default async function SettingsPage() {
  const db = await readDb();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">설정 · 템플릿</h1>
        <p className="text-sm text-muted-foreground">과정, 테스트, 체크리스트 템플릿을 검토합니다.</p>
      </div>
      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>과정 ({db.courses.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {db.courses.map((course) => (
              <div key={course.id} className="rounded-lg border p-2">
                <p className="font-semibold">{course.name}</p>
                <p className="text-muted-foreground">{course.materials}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>테스트 템플릿</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {db.testTemplates.map((template) => (
              <div key={template.id} className="rounded-lg border p-2">
                <p className="font-semibold">{template.name}</p>
                <p className="text-muted-foreground">총 {template.totalQuestions}문항</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>체크리스트 템플릿</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {db.checklistTemplates.map((template) => (
              <div key={template.id} className="rounded-lg border p-2">
                <p className="font-semibold">{template.name}</p>
                <p className="text-muted-foreground">{template.fields.length}개의 항목</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
