import { AddRoomDialog } from "@/components/rooms/add-room-dialog";
import { RoomTable } from "@/components/rooms/room-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRoomsOverview } from "@/lib/queries";
import { requireUser } from "@/lib/auth";

export default async function RoomsPage() {
  await requireUser("SUPER");
  const rooms = await getRoomsOverview();
  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-semibold">강의실 관리</h1>
          <p className="text-sm text-muted-foreground">강의실 수용 인원과 배정 선생 수를 관리하세요.</p>
        </div>
        <AddRoomDialog />
      </section>
      <Card>
        <CardHeader>
          <CardTitle>강의실 목록</CardTitle>
        </CardHeader>
        <CardContent>
          <RoomTable rooms={rooms} />
        </CardContent>
      </Card>
    </div>
  );
}
