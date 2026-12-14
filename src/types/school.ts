export type UserRole = 'super_admin' | 'teacher' | 'student' | 'parent';

export type PortalSurfaceMode = 'web' | 'app';

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';
export type TeacherAttendanceStatus = 'Present' | 'Absent' | 'Leave';

export interface SchoolInfo {
  name: string;
  affiliationBoard: string;
  academicYear: string;
  motto: string;
  principalName: string;
  contactEmail: string;
  address: string;
}

export interface Student {
  id: string;
  name: string;
  className: string;
  rollNumber: string;
  guardianType: 'Parent' | 'Guardian';
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  address: string;
  password: string;
  studentEmail: string;
  dob: string;
  bloodGroup: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  password: string;
  employeeCode: string;
  department: string;
  assignedClasses: string[];
  subjects: string[];
  phone: string;
  qualification: string;
}

export interface StudentAttendanceRecord {
  id: string;
  studentId: string;
  className: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  markedByTeacherId: string;
  note?: string;
}

export interface TeacherAttendanceRecord {
  id: string;
  teacherId: string;
  date: string; // YYYY-MM-DD
  status: TeacherAttendanceStatus;
  markedByAdmin: string;
  note?: string;
}

export interface MarkEntry {
  id: string;
  studentId: string;
  className: string;
  examName: string;
  subject: string;
  score: number;
  maxScore: number;
  grade: string;
  remarks: string;
  enteredByTeacherId: string;
  updatedAt: string;
  verifiedByAdmin: boolean;
}

export type Weekday = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface TimetableSlot {
  id: string;
  className: string;
  day: Weekday;
  period: number;
  timeRange: string;
  subject: string;
  teacherName: string;
  room: string;
}

export interface ExamScheduleItem {
  id: string;
  className: string;
  examName: string;
  subject: string;
  date: string;
  timeRange: string;
  room: string;
  syllabusUnits: string;
}

export type ActivityCategory =
  | 'Extracurricular'
  | 'Internal Competition'
  | 'External Competition'
  | 'Mentor Program';

export interface ActivityOrCompetition {
  id: string;
  title: string;
  category: ActivityCategory;
  date: string;
  registrationDeadline: string;
  deadlineOrTime: string;
  targetClasses: string[];
  venue: string;
  organizer: string;
  contactStaffName: string;
  contactStaffPhone: string;
  description: string;
}

export interface ActivityRegistration {
  id: string;
  activityId: string;
  studentId: string;
  registeredAt: string;
}

export interface HomeworkAssignment {
  id: string;
  className: string;
  subject: string;
  day: Weekday;
  title: string;
  description: string;
  dueDate: string;
  assignedDate: string;
  teacherId: string;
  teacherName: string;
  requiresParentSignature: boolean;
}

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  studentId: string;
  completed: boolean;
  completedAt?: string;
  parentSigned: boolean;
  parentSignedBy?: string;
  parentSignatureDataUrl?: string;
  parentSignedAt?: string;
}

export interface AttendanceReminder {
  id: string;
  studentId: string;
  className: string;
  message: string;
  sentBy: string;
  sentAt: string;
  acknowledged: boolean;
}

export interface RecordedLesson {
  id: string;
  className: string;
  subject: string;
  unitNumber: number;
  unitTitle: string;
  topicTitle: string;
  duration: string;
  teacherId: string;
  teacherName: string;
  videoType: 'interactive' | 'youtube' | 'mp4';
  videoUrl: string;
  thumbnailUrl: string;
  summary: string;
  keyPoints: string[];
  pdfTitle: string;
  pdfContent: string;
  pdfFileUrl?: string;
  createdAt: string;
}

export interface AuthSession {
  role: UserRole;
  userId: string; // 'super_admin' | teacher.id | student.id
  portalMode: PortalSurfaceMode;
}

export interface SchoolDatabaseState {
  schoolInfo: SchoolInfo;
  classes: string[];
  subjects: string[];
  students: Student[];
  teachers: Teacher[];
  studentAttendance: StudentAttendanceRecord[];
  teacherAttendance: TeacherAttendanceRecord[];
  marks: MarkEntry[];
  timetable: TimetableSlot[];
  examSchedules: ExamScheduleItem[];
  activities: ActivityOrCompetition[];
  activityRegistrations: ActivityRegistration[];
  homeworks: HomeworkAssignment[];
  homeworkSubmissions: HomeworkSubmission[];
  attendanceReminders: AttendanceReminder[];
  lessons: RecordedLesson[];
}
