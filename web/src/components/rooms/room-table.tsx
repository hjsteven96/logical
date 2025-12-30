import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface RoomItem {
  id: string;
  name: string;
  capacity: number | null;
  requiredTeachers: number | null;
}

export function RoomTable({ rooms }: { rooms: RoomItem[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>강의실</TableHead>
          <TableHead>수용 인원</TableHead>
          <TableHead>배정 선생 수</TableHead>
          <TableHead className="w-[120px]">수정</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rooms.map((room) => (
          <TableRow key={room.id}>
            <TableCell>{room.name}</TableCell>
            <TableCell>{room.capacity ?? "-"}</TableCell>
            <TableCell>{room.requiredTeachers ?? "-"}</TableCell>
            <TableCell>
              <Button variant="outline" size="sm" type="button">
                수정
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
