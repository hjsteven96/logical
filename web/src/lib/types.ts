export type UserRole = "SUPER" | "TEACHER" | "STAFF" | "ONLINE_TEACHER";
export type ClassType =
  | "CARING"
  | "PRACTICAL_TEST"
  | "LOGIC_TEST"
  | "ONLINE";
export type AttendanceStatus =
  | "PRESENT"
  | "LATE"
  | "ABSENT"
  | "PLANNED"
  | "RESCHEDULED";
export type HomeworkStatus = "PENDING" | "DONE" | "MISSING";
export type StudentStatus = "ACTIVE" | "PAUSED" | "WITHDRAWN";
export type ReportStatus = "DRAFT" | "SCHEDULED" | "SENT";
export type AbsenceStatus = "REQUESTED" | "APPROVED" | "REJECTED" | "CLOSED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  isActive: boolean;
  teacherProfileId?: string;
  staffProfileId?: string;
}

export interface Teacher {
  id: string;
  userId: string;
  name: string;
  phone: string;
  isOffline: boolean;
  isOnline: boolean;
  roles: string[];
  color?: string;
}

export interface Staff {
  id: string;
  userId: string;
  name: string;
  phone: string;
  focus: string[];
  isActive: boolean;
}

export interface Parent {
  id: string;
  name: string;
  contact: string;
  channelType: string;
  channelUserId: string;
  studentIds: string[];
}

export interface RoomType {
  id: string;
  name: string;
  capacity: number;
  requiredTeachers: number;
}

export interface Room {
  id: string;
  name: string;
  roomTypeId?: string;
  capacity?: number;
  requiredTeachers?: number;
}

export interface Course {
  id: string;
  name: string;
  subject: string;
  targetGrades: number[];
  totalUnits: number;
  materials?: string;
}

export interface LessonUnit {
  id: string;
  courseId: string;
  order: number;
  title: string;
  difficulty: string;
  videoUrl?: string | null;
  bookRange?: string | null;
}

export interface Student {
  id: string;
  name: string;
  gradeNumber: number;
  school?: string | null;
  phoneNumber?: string | null;
  phoneLast4?: string | null;
  status: StudentStatus;
  isActive: boolean;
  parentIds: string[];
  counselorId?: string;
  tags: string[];
  primaryTeacherId?: string;
  createdAt: string;
  classMode?: "ONLINE" | "OFFLINE";
  notes?: string | null;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  status: "ACTIVE" | "ENDED";
  startDate: string;
  endDate: string | null;
}

export interface StudentScheduleRule {
  id: string;
  studentId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  classType: ClassType;
  channel: "OFFLINE" | "ONLINE";
  roomId?: string | null;
}

export interface StudentScheduleOverride {
  id: string;
  studentId: string;
  weekStartDate: string;
  originalDayOfWeek: string;
  targetDayOfWeek: string;
  targetDate: string;
  targetRoomId?: string | null;
  reason?: string | null;
  updatedAt: string;
}

export interface Session {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  classType: ClassType;
  roomId: string | null;
  status: "SCHEDULED" | "DONE" | "CANCELED";
  zoomLink: string | null;
}

export interface SessionTeacher {
  id: string;
  sessionId: string;
  teacherId: string;
  role: "LEAD" | "ASSIST";
}

export interface SessionTime {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}

export interface StudentDailyStatus {
  id: string;
  studentId: string;
  dayOfWeek: string;
  date: string;
  attendanceStatus: "PRESENT" | "LATE" | "ABSENT";
  homeworkStatus: "DONE" | "MISSING";
  questionCount?: number;
  absenceReason?: string | null;
}

export interface TeacherShift {
  id: string;
  teacherId: string;
  date: string;
  startTime: string;
  endTime: string;
  shiftType: string;
  roomId?: string | null;
}

export interface TeacherWorkSchedule {
  id: string;
  teacherId: string;
  weekStartDate: string;
  availableDays: string[];
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  sessionId: string;
  status: AttendanceStatus;
  checkTime: string | null;
  source: "TABLET" | "TEACHER" | "SYSTEM";
}

export interface AbsenceCase {
  id: string;
  studentId: string;
  sessionId: string;
  status: AbsenceStatus;
  notes?: string;
  staffId?: string;
  createdAt: string;
}

export interface HomeworkPlan {
  id: string;
  studentId: string;
  weekId: string;
  createdAt: string;
  totalLines: number;
}

export interface HomeworkItem {
  id: string;
  planId: string;
  date: string;
  type: string;
  lessonUnitId?: string;
  order: number;
  description?: string;
}

export interface HomeworkSubmission {
  id: string;
  studentId: string;
  homeworkItemId: string;
  status: HomeworkStatus;
  submittedAt: string | null;
  channel: string;
  fileUrl?: string | null;
  verified?: boolean;
}

export interface LessonProgress {
  id: string;
  studentId: string;
  lessonUnitId: string;
  phase: string;
  updatedAt: string;
}

export interface TestTemplateSection {
  name: string;
  questions: number;
}

export interface TestTemplate {
  id: string;
  name: string;
  type: "PRACTICAL" | "LOGIC";
  totalQuestions: number;
  sections: TestTemplateSection[];
}

export interface TestPaper {
  id: string;
  sessionId: string;
  studentId: string;
  templateId: string;
  status: "IN_PROGRESS" | "GRADED" | "ABSENT";
}

export interface TestResult {
  id: string;
  testPaperId: string;
  correct: number;
  total: number;
  difficulty: string;
  sectionScores?: Record<string, number>;
}

export interface LogicTestResult {
  id: string;
  sessionId: string;
  studentId: string;
  homeworkCompletedCount: number;
  homeworkTotalCount: number;
  summaryText: string;
  attendance?: string;
}

export interface ChecklistField {
  id: string;
  label: string;
  type: string;
}

export interface ChecklistTemplate {
  id: string;
  name: string;
  fields: ChecklistField[];
}

export interface ChecklistResponse {
  id: string;
  templateId: string;
  sessionId: string;
  teacherId: string;
  payload: Record<string, unknown>;
  submittedAt: string;
}

export interface ParentReport {
  id: string;
  studentId: string;
  weekId: string;
  attendanceRate: number;
  homeworkRate: number;
  progressNote: string;
  detail: string;
  teacherId: string;
  status: ReportStatus;
  updatedAt: string;
}

export interface NotificationTemplate {
  id: string;
  title: string;
  channel: string;
  body: string;
  variables: string[];
}

export interface NotificationLog {
  id: string;
  templateId: string;
  targetType: "STUDENT" | "PARENT";
  targetId: string;
  channel: string;
  payload: Record<string, unknown>;
  status: string;
  sentAt: string;
}

export interface FeedbackEntry {
  id: string;
  teacherId: string;
  studentId: string;
  date: string;
  content: string;
  visibility: "INTERNAL" | "SHARED";
}

export interface TeacherEvaluation {
  id: string;
  teacherId: string;
  studentId: string;
  score: number;
  comment: string;
  submittedAt: string;
}

export interface TeacherAward {
  id: string;
  teacherId: string;
  month: string;
  title: string;
  description?: string;
}

export interface ChannelAccount {
  id: string;
  ownerType: "Student" | "Parent";
  ownerId: string;
  channelType: string;
  channelUserId: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  entity: string;
  entityId?: string;
  action: string;
  timestamp: string;
  payload?: Record<string, unknown>;
}

export interface Database {
  users: User[];
  staff: Staff[];
  teachers: Teacher[];
  parents: Parent[];
  roomTypes: RoomType[];
  rooms: Room[];
  courses: Course[];
  lessonUnits: LessonUnit[];
  students: Student[];
  enrollments: Enrollment[];
  studentScheduleRules: StudentScheduleRule[];
  sessions: Session[];
  sessionTeachers: SessionTeacher[];
  studentScheduleOverrides: StudentScheduleOverride[];
  sessionTimes: SessionTime[];
  studentDailyStatuses: StudentDailyStatus[];
  teacherShifts: TeacherShift[];
  teacherWorkSchedules: TeacherWorkSchedule[];
  attendanceRecords: AttendanceRecord[];
  absenceCases: AbsenceCase[];
  homeworkPlans: HomeworkPlan[];
  homeworkItems: HomeworkItem[];
  homeworkSubmissions: HomeworkSubmission[];
  lessonProgress: LessonProgress[];
  testTemplates: TestTemplate[];
  testPapers: TestPaper[];
  testResults: TestResult[];
  logicTestResults: LogicTestResult[];
  checklistTemplates: ChecklistTemplate[];
  checklistResponses: ChecklistResponse[];
  parentReports: ParentReport[];
  notificationTemplates: NotificationTemplate[];
  notificationLogs: NotificationLog[];
  feedback: FeedbackEntry[];
  teacherEvaluations: TeacherEvaluation[];
  teacherAwards: TeacherAward[];
  channelAccounts: ChannelAccount[];
  auditLogs: AuditLogEntry[];
}
