import { Check } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Teacher, TeacherWorkSchedule } from "@/lib/types";

interface AssignmentItem {
  id: string;
  teacherId: string;
  teacherName: string;
  shiftType: string;
  startTime: string;
  endTime: string;
}

interface RoomSlot {
  roomId: string;
  roomName: string;
  requiredTeachers: number;
  assignments: AssignmentItem[];
}

interface AssignmentDay {
  code: string;
  label: string;
  displayDate: string;
  date: string;
  isToday: boolean;
  rooms: RoomSlot[];
}

interface TeacherAvailabilityOverviewProps {
  teachers: Teacher[];
  workSchedules: TeacherWorkSchedule[];
  schedule: AssignmentDay[];
}

const DAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"];
const DAY_CODES = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export function TeacherAvailabilityOverview({ teachers, workSchedules, schedule }: TeacherAvailabilityOverviewProps) {
  // Create a map of teacherId -> available days
  const availabilityMap = new Map<string, Set<string>>();
  workSchedules.forEach((ws) => {
    availabilityMap.set(ws.teacherId, new Set(ws.availableDays));
  });

  // Create a map of (dayCode + teacherId) -> isAssigned
  const assignmentMap = new Map<string, boolean>();
  schedule.forEach((day) => {
    day.rooms.forEach((room) => {
      room.assignments.forEach((assignment) => {
        assignmentMap.set(`${day.code}-${assignment.teacherId}`, true);
      });
    });
  });

  // Group teachers by day
  const teachersByDay = DAY_CODES.map((dayCode, index) => {
    const availableTeachers = teachers.filter((teacher) => {
      const availability = availabilityMap.get(teacher.id);
      return availability && availability.has(dayCode);
    });

    return {
      code: dayCode,
      label: DAY_LABELS[index],
      teachers: availableTeachers,
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">요일별 근무 가능 선생님</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-7">
          {teachersByDay.map((day) => (
            <div key={day.code} className="space-y-2">
              <p className="text-sm font-semibold text-muted-foreground">{day.label}요일</p>
              <div className="flex flex-col gap-1">
                {day.teachers.length === 0 ? (
                  <p className="text-xs text-muted-foreground">가능한 선생님 없음</p>
                ) : (
                  day.teachers.map((teacher) => {
                    const isAssigned = assignmentMap.has(`${day.code}-${teacher.id}`);
                    return (
                      <Badge
                        key={teacher.id}
                        variant="outline"
                        className={`justify-start gap-1.5 text-xs ${isAssigned ? "opacity-40" : ""}`}
                      >
                        {isAssigned && <Check className="h-3 w-3" />}
                        {teacher.name}
                      </Badge>
                    );
                  })
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
