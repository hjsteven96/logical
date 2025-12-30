import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AddTeacherDialog } from "@/components/teachers/add-teacher-dialog";
import { getTeachersOverview } from "@/lib/queries";
import { requireUser } from "@/lib/auth";

export default async function TeachersPage() {
  await requireUser("SUPER");
  const teachers = await getTeachersOverview();
  const caringTeachers = teachers.filter((teacher) => teacher.isOffline);
  const logicTeachers = teachers.filter((teacher) => teacher.isOnline);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-semibold">선생님 관리</h1>
          <p className="text-sm text-muted-foreground">케어링/실전 · 로직 선생님을 한곳에서 관리하세요.</p>
        </div>
        <div className="flex gap-2">
          <AddTeacherDialog />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>전체 선생님</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{teachers.length}명</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>케어링/실전</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{caringTeachers.length}명</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>로직/온라인</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{logicTeachers.length}명</CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <Tabs defaultValue="caring" className="gap-0">
          <div className="border-b px-6 py-4">
            <TabsList className="h-9 w-fit gap-2 bg-transparent p-0">
              <TabsTrigger value="caring" className="flex-none">
                케어링/실전 선생
              </TabsTrigger>
              <TabsTrigger value="logic" className="flex-none">
                로직 테스트 선생
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="caring" className="mt-0">
            <div className="px-6 py-6">
              <TeacherTable teachers={caringTeachers} emptyLabel="케어링 선생님이 없습니다." showAssigned={false} />
            </div>
          </TabsContent>
          <TabsContent value="logic" className="mt-0">
            <div className="px-6 py-6">
              <TeacherTable teachers={logicTeachers} emptyLabel="로직 선생님이 없습니다." showAssigned />
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}

interface TeacherRow {
  id: string;
  name: string;
  phone: string;
  roles: string[];
  email?: string;
  color?: string;
  assignedCount: number;
  isOnline: boolean;
}

function TeacherTable({
  teachers,
  emptyLabel,
  showAssigned = true,
}: {
  teachers: TeacherRow[];
  emptyLabel: string;
  showAssigned?: boolean;
}) {
  if (!teachers.length) {
    return (
      <div className="py-10 text-center text-sm text-muted-foreground">{emptyLabel}</div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>선생님</TableHead>
            <TableHead>연락처</TableHead>
            <TableHead>계정 이메일</TableHead>
            {showAssigned && <TableHead>담당 학생</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {teachers.map((teacher) => (
            <TableRow key={teacher.id}>
              <TableCell className="font-medium">{teacher.name}</TableCell>
              <TableCell>{teacher.phone}</TableCell>
              <TableCell>{teacher.email ?? "-"}</TableCell>
              {showAssigned && (
                <TableCell>{teacher.isOnline ? `${teacher.assignedCount}명` : "-"}</TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
