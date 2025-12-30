import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const studentSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  gradeNumber: z.number().int().min(1).max(12),
  school: z.string().max(60).optional().nullable(),
  phoneNumber: z.string().min(8).max(20),
  status: z.enum(["ACTIVE", "PAUSED", "WITHDRAWN"]).default("ACTIVE"),
  parentIds: z.array(z.string()).default([]),
  counselorId: z.string().optional().nullable(),
  tags: z.array(z.string()).default([]),
  primaryTeacherId: z.string().optional().nullable(),
  classMode: z.enum(["ONLINE", "OFFLINE"]).default("OFFLINE"),
  notes: z.string().max(500).optional().nullable(),
});

export const scheduleRuleSchema = z.object({
  id: z.string().optional(),
  studentId: z.string(),
  dayOfWeek: z.enum(["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]),
  startTime: z.string(),
  endTime: z.string(),
  classType: z.enum(["CARING", "PRACTICAL_TEST", "LOGIC_TEST", "ONLINE"]),
  channel: z.enum(["OFFLINE", "ONLINE"]),
});

export const sessionSchema = z.object({
  id: z.string().optional(),
  date: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  classType: z.enum(["CARING", "PRACTICAL_TEST", "LOGIC_TEST", "ONLINE"]),
  roomId: z.string().nullish(),
  status: z.enum(["SCHEDULED", "DONE", "CANCELED"]).default("SCHEDULED"),
  zoomLink: z.string().url().nullable().optional(),
});

export const homeworkPlanSchema = z.object({
  id: z.string().optional(),
  studentId: z.string(),
  weekId: z.string(),
  totalLines: z.number().int().min(1).max(30),
});

export const homeworkItemSchema = z.object({
  id: z.string().optional(),
  planId: z.string(),
  date: z.string(),
  type: z.string(),
  lessonUnitId: z.string().optional().nullable(),
  order: z.number().int(),
  description: z.string().optional().nullable(),
});

export const parentReportSchema = z.object({
  id: z.string().optional(),
  studentId: z.string(),
  weekId: z.string(),
  attendanceRate: z.number().min(0).max(100),
  homeworkRate: z.number().min(0).max(100),
  progressNote: z.string().min(3),
  detail: z.string().min(3),
  teacherId: z.string(),
  status: z.enum(["DRAFT", "SCHEDULED", "SENT"]).default("DRAFT"),
});

export const absenceSchema = z.object({
  id: z.string().optional(),
  studentId: z.string(),
  sessionId: z.string(),
  status: z.enum(["REQUESTED", "APPROVED", "REJECTED", "CLOSED"]),
  notes: z.string().optional().nullable(),
  staffId: z.string().optional().nullable(),
});

export const teacherInputSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(5).max(20),
  isOffline: z.boolean(),
  isOnline: z.boolean(),
});

export const roomSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  capacity: z.number().int().min(1).max(50),
  requiredTeachers: z.number().int().min(1).max(5),
});

export const sessionTimeSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type StudentInput = z.infer<typeof studentSchema>;
export type SessionInput = z.infer<typeof sessionSchema>;
export type HomeworkPlanInput = z.infer<typeof homeworkPlanSchema>;
export type HomeworkItemInput = z.infer<typeof homeworkItemSchema>;
export type ParentReportInput = z.infer<typeof parentReportSchema>;
export type AbsenceInput = z.infer<typeof absenceSchema>;
export type TeacherInput = z.infer<typeof teacherInputSchema>;
export type RoomInput = z.infer<typeof roomSchema>;
export type SessionTimeInput = z.infer<typeof sessionTimeSchema>;
