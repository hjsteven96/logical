import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOperationsOverview } from "@/lib/queries";
import { updateAbsenceAction, type AbsenceState } from "./actions";

async function updateAbsence(formData: FormData) {
  "use server";
  await updateAbsenceAction({} as AbsenceState, formData);
}

export default async function OperationsPage() {
  const { rooms, shifts, absences } = await getOperationsOverview();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">강의실 · 근무 · 결석 처리</h1>
        <p className="text-sm text-muted-foreground">실시간 자원 배치와 결석 티켓을 관리합니다.</p>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        {rooms.map((room) => (
          <Card key={room.id}>
            <CardHeader>
              <CardTitle>{room.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                타입 {room.type?.name} · 정원 {room.type?.capacity}명 · 최소 교사 {room.type?.requiredTeachers}명
              </p>
            </CardContent>
          </Card>
        ))}
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>선생 근무표</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {shifts.map((shift) => (
              <div key={shift.id} className="rounded-lg border p-3 text-sm">
                <p className="font-semibold">{shift.teacher?.name ?? shift.teacherId}</p>
                <p className="text-muted-foreground">
                  {shift.date} {shift.startTime}~{shift.endTime} ({shift.shiftType}) · {shift.room?.name ?? "강의실 미배정"}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>결석/보강 티켓</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {absences.map((ticket) => (
              <form key={ticket.id} action={updateAbsence} className="rounded-xl border p-3 text-sm">
                <input type="hidden" name="id" value={ticket.id} />
                <input type="hidden" name="studentId" value={ticket.studentId} />
                <input type="hidden" name="sessionId" value={ticket.sessionId} />
                <p className="font-semibold">{ticket.student?.name ?? ticket.studentId}</p>
                <p className="text-muted-foreground">{ticket.session?.date} {ticket.session?.classType}</p>
                <label className="mt-2 flex flex-col text-xs">
                  상태
                  <select name="status" defaultValue={ticket.status} className="mt-1 rounded-md border px-2 py-1">
                    <option value="REQUESTED">요청</option>
                    <option value="APPROVED">승인</option>
                    <option value="REJECTED">거절</option>
                    <option value="CLOSED">종결</option>
                  </select>
                </label>
                <label className="mt-2 flex flex-col text-xs">
                  메모
                  <input
                    name="notes"
                    defaultValue={ticket.notes ?? ""}
                    className="mt-1 rounded-md border px-2 py-1"
                    placeholder="사유"
                  />
                </label>
                <Button type="submit" size="sm" className="mt-3">
                  저장
                </Button>
              </form>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
