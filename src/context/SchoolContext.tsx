import React, { createContext, useContext, useEffect, useState } from 'react';
import { formatLocalDate, INITIAL_SCHOOL_STATE, resolveLessonThumbnail } from '../data/seedData';
import { TRANSLATIONS } from '../data/i18n';
import {
  ActivityOrCompetition,
  AttendanceStatus,
  AuthSession,
  ExamScheduleItem,
  HomeworkAssignment,
  MarkEntry,
  PortalSurfaceMode,
  RecordedLesson,
  SchoolDatabaseState,
  SchoolInfo,
  Student,
  Teacher,
  TeacherAttendanceStatus,
  TimetableSlot,
} from '../types/school';

import { APP_THEMES, AppThemeConfig, AppThemeId } from '../data/themes';

const STORAGE_KEY = 'vidyahub_cbse_school_state_v2';
const SESSION_KEY = 'vidyahub_cbse_auth_session_v2';
const THEME_KEY = 'vidyahub_theme_v1';

export function computeGrade(score: number, maxScore: number): string {
  const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
  if (pct >= 91) return 'A1';
  if (pct >= 81) return 'A2';
  if (pct >= 71) return 'B1';
  if (pct >= 61) return 'B2';
  if (pct >= 51) return 'C1';
  if (pct >= 41) return 'C2';
  if (pct >= 33) return 'D';
  return 'E';
}

function hydrateSchoolState(raw: Partial<SchoolDatabaseState>): SchoolDatabaseState {
  return {
    ...INITIAL_SCHOOL_STATE,
    ...raw,
    students: (raw.students ?? INITIAL_SCHOOL_STATE.students).map((s) => ({
      ...s,
      guardianType: s.guardianType ?? 'Parent',
      address: s.address ?? 'Chennai, Tamil Nadu',
      password: s.password ?? 'student123',
    })),
    teachers: (raw.teachers ?? INITIAL_SCHOOL_STATE.teachers).map((tch) => ({
      ...tch,
      password: tch.password ?? 'teacher123',
    })),
    activities: (raw.activities ?? INITIAL_SCHOOL_STATE.activities).map((act) => ({
      ...act,
      registrationDeadline: act.registrationDeadline ?? act.date,
      contactStaffName: act.contactStaffName ?? 'School Coordinator',
      contactStaffPhone: act.contactStaffPhone ?? '+91 94440 12000',
    })),
    activityRegistrations:
      raw.activityRegistrations ?? INITIAL_SCHOOL_STATE.activityRegistrations,
    homeworks: (raw.homeworks ?? INITIAL_SCHOOL_STATE.homeworks).map((hw) => ({
      ...hw,
      day: hw.day ?? 'Monday',
      assignedDate: hw.assignedDate ?? formatLocalDate(new Date()),
    })),
    homeworkSubmissions:
      raw.homeworkSubmissions ?? INITIAL_SCHOOL_STATE.homeworkSubmissions,
    attendanceReminders:
      raw.attendanceReminders ?? INITIAL_SCHOOL_STATE.attendanceReminders,
    lessons: (raw.lessons ?? INITIAL_SCHOOL_STATE.lessons).map((les) => ({
      ...les,
      thumbnailUrl: resolveLessonThumbnail(les.thumbnailUrl, les.subject),
    })),
  };
}

interface SchoolContextValue {
  state: SchoolDatabaseState;
  session: AuthSession | null;
  themeId: AppThemeId;
  activeTheme: AppThemeConfig;
  setThemeId: (id: AppThemeId) => void;
  t: (key: string) => string;

  // Unified Auth & Sign Up
  loginStudentOrParent: (
    email: string,
    password: string,
    asRole?: 'student' | 'parent'
  ) => { ok: boolean; error?: string };
  registerStudentApplication: (
    student: Omit<Student, 'id'>
  ) => { ok: boolean; student?: Student; error?: string };
  loginAsTeacher: (teacherEmail: string, password: string) => { ok: boolean; error?: string };
  registerTeacherAccount: (teacher: {
    name: string;
    email: string;
    department: string;
    phone: string;
    password: string;
  }) => { ok: boolean; teacher?: Teacher; error?: string };
  loginAsAdmin: (adminEmail: string) => { ok: boolean; error?: string };
  quickLaunchPortal: (role: AuthSession['role'], userId: string, portalMode: PortalSurfaceMode) => void;
  setPortalMode: (mode: PortalSurfaceMode) => void;
  logout: () => void;
  resetDemoData: () => void;

  // Super Admin & Teacher Mutations
  updateSchoolInfo: (info: SchoolInfo) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (studentId: string) => void;
  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  updateTeacher: (teacher: Teacher) => void;
  deleteTeacher: (teacherId: string) => void;

  markStudentAttendance: (
    studentId: string,
    className: string,
    date: string,
    status: AttendanceStatus,
    markedByTeacherId: string,
    note?: string
  ) => void;
  sendAttendanceReminder: (studentId: string, className: string, message: string, sentBy: string) => void;
  acknowledgeAttendanceReminder: (reminderId: string) => void;

  markTeacherAttendance: (
    teacherId: string,
    date: string,
    status: TeacherAttendanceStatus,
    note?: string
  ) => void;

  upsertMark: (entry: Omit<MarkEntry, 'id' | 'grade' | 'updatedAt'> & { id?: string }) => void;
  verifyMark: (markId: string, verified: boolean) => void;
  deleteMark: (markId: string) => void;

  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  deleteTimetableSlot: (slotId: string) => void;

  addExamSchedule: (item: Omit<ExamScheduleItem, 'id'>) => void;
  deleteExamSchedule: (examId: string) => void;

  addActivity: (item: Omit<ActivityOrCompetition, 'id'>) => void;
  deleteActivity: (activityId: string) => void;
  toggleActivityRegistration: (activityId: string, studentId: string) => void;

  addHomework: (hw: Omit<HomeworkAssignment, 'id' | 'assignedDate'> & { assignedDate?: string }) => void;
  deleteHomework: (homeworkId: string) => void;
  toggleHomeworkComplete: (homeworkId: string, studentId: string) => void;
  signHomeworkAsParent: (
    homeworkId: string,
    studentId: string,
    parentSignedBy: string,
    parentSignatureDataUrl: string
  ) => void;

  addLesson: (lesson: Omit<RecordedLesson, 'id' | 'createdAt'>) => void;
  deleteLesson: (lessonId: string) => void;
}

const SchoolContext = createContext<SchoolContextValue | null>(null);

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SchoolDatabaseState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return hydrateSchoolState(JSON.parse(saved) as Partial<SchoolDatabaseState>);
    } catch {
      // ignore storage errors
    }
    return INITIAL_SCHOOL_STATE;
  });

  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) return JSON.parse(saved) as AuthSession;
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const [themeId, setThemeId] = useState<AppThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY) as AppThemeId | null;
      if (saved && APP_THEMES.some((item) => item.id === saved)) return saved;
    } catch {
      // ignore
    }
    return 'cobalt';
  });

  const activeTheme =
    APP_THEMES.find((item) => item.id === themeId) ?? APP_THEMES[0];

  useEffect(() => {
    const root = document.documentElement;
    Object.entries(activeTheme.cssVars).forEach(([prop, val]) => {
      root.style.setProperty(prop, val);
    });
    try {
      localStorage.setItem(THEME_KEY, themeId);
    } catch {
      // ignore
    }
  }, [activeTheme, themeId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [session]);

  const t = (key: string) => TRANSLATIONS.en[key] ?? key;

  const loginStudentOrParent = (
    email: string,
    password: string,
    asRole: 'student' | 'parent' = 'student'
  ) => {
    const normalizedEmail = email.trim().toLowerCase();
    const match = state.students.find(
      (s) =>
        s.parentEmail.toLowerCase() === normalizedEmail ||
        s.studentEmail.toLowerCase() === normalizedEmail
    );
    if (!match) {
      return {
        ok: false,
        error: 'No registered Student / Parent account matches this email. Please sign up first or try radha.parent@example.com.',
      };
    }
    if ((match.password || 'student123') !== password) {
      return {
        ok: false,
        error: 'Incorrect password. Demo password is student123 (or use the password you registered with).',
      };
    }
    setSession({ role: asRole, userId: match.id, portalMode: 'web' });
    return { ok: true };
  };

  const registerStudentApplication = (student: Omit<Student, 'id'>) => {
    const duplicateRoll = state.students.find(
      (s) =>
        s.className.toLowerCase() === student.className.trim().toLowerCase() &&
        s.rollNumber.toLowerCase() === student.rollNumber.trim().toLowerCase()
    );
    if (duplicateRoll) {
      return {
        ok: false,
        error: `Roll Number ${student.rollNumber} is already registered in ${student.className}.`,
      };
    }
    const duplicateEmail = state.students.find(
      (s) => s.parentEmail.toLowerCase() === student.parentEmail.trim().toLowerCase()
    );
    if (duplicateEmail) {
      return {
        ok: false,
        error: `Parent / Guardian email ${student.parentEmail} is already registered. Please sign in.`,
      };
    }
    const created: Student = {
      ...student,
      id: `stu-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      students: [...prev.students, created],
    }));
    return { ok: true, student: created };
  };

  const loginAsTeacher = (teacherEmail: string, password: string) => {
    const match = state.teachers.find(
      (tItem) => tItem.email.toLowerCase() === teacherEmail.trim().toLowerCase()
    );
    if (!match) {
      return {
        ok: false,
        error: 'No teacher found with that email. Register as a teacher or try anitha.math@vidyahub.edu.',
      };
    }
    if ((match.password || 'teacher123') !== password) {
      return {
        ok: false,
        error: 'Incorrect password. Demo password is teacher123 (or use your registered password).',
      };
    }
    setSession({ role: 'teacher', userId: match.id, portalMode: 'web' });
    return { ok: true };
  };

  const registerTeacherAccount = (input: {
    name: string;
    email: string;
    department: string;
    phone: string;
    password: string;
  }) => {
    const existing = state.teachers.find(
      (item) => item.email.toLowerCase() === input.email.trim().toLowerCase()
    );
    if (existing) {
      return {
        ok: false,
        error: `Teacher email ${input.email} is already registered. Please sign in.`,
      };
    }
    const created: Teacher = {
      id: `tch-${Date.now()}`,
      name: input.name.trim(),
      email: input.email.trim(),
      password: input.password,
      employeeCode: `CBSE-T0${state.teachers.length + 1}`,
      department: input.department.trim() || 'General Faculty',
      assignedClasses: [],
      subjects: [],
      phone: input.phone.trim() || '+91 94440 00000',
      qualification: 'B.Ed. / Faculty Member',
    };
    setState((prev) => ({
      ...prev,
      teachers: [...prev.teachers, created],
    }));
    return { ok: true, teacher: created };
  };

  const loginAsAdmin = (adminEmail: string) => {
    const normalized = adminEmail.trim().toLowerCase();
    if (
      normalized !== state.schoolInfo.contactEmail.toLowerCase() &&
      normalized !== 'admin@vidyahub.edu' &&
      normalized !== 'principal@vidyahub.edu'
    ) {
      return {
        ok: false,
        error: `Admin email not recognized. Try ${state.schoolInfo.contactEmail}.`,
      };
    }
    setSession({ role: 'super_admin', userId: 'super_admin', portalMode: 'web' });
    return { ok: true };
  };

  const quickLaunchPortal = (
    role: AuthSession['role'],
    userId: string,
    portalMode: PortalSurfaceMode
  ) => {
    setSession({ role, userId, portalMode });
  };

  const setPortalMode = (portalMode: PortalSurfaceMode) => {
    setSession((prev) => (prev ? { ...prev, portalMode } : null));
  };

  const logout = () => setSession(null);

  const resetDemoData = () => {
    setState(INITIAL_SCHOOL_STATE);
    setSession(null);
  };

  const updateSchoolInfo = (schoolInfo: SchoolInfo) => {
    setState((prev) => ({ ...prev, schoolInfo }));
  };

  const updateStudent = (student: Student) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === student.id ? student : s)),
    }));
  };

  const deleteStudent = (studentId: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== studentId),
      studentAttendance: prev.studentAttendance.filter((a) => a.studentId !== studentId),
      marks: prev.marks.filter((m) => m.studentId !== studentId),
      homeworkSubmissions: prev.homeworkSubmissions.filter((h) => h.studentId !== studentId),
      activityRegistrations: prev.activityRegistrations.filter((r) => r.studentId !== studentId),
      attendanceReminders: prev.attendanceReminders.filter((rem) => rem.studentId !== studentId),
    }));
  };

  const addTeacher = (teacher: Omit<Teacher, 'id'>) => {
    const id = `tch-${Date.now()}`;
    setState((prev) => ({ ...prev, teachers: [...prev.teachers, { ...teacher, id }] }));
  };

  const updateTeacher = (teacher: Teacher) => {
    setState((prev) => ({
      ...prev,
      teachers: prev.teachers.map((item) => (item.id === teacher.id ? teacher : item)),
    }));
  };

  const deleteTeacher = (teacherId: string) => {
    setState((prev) => ({
      ...prev,
      teachers: prev.teachers.filter((item) => item.id !== teacherId),
      teacherAttendance: prev.teacherAttendance.filter((a) => a.teacherId !== teacherId),
    }));
  };

  const markStudentAttendance = (
    studentId: string,
    className: string,
    date: string,
    status: AttendanceStatus,
    markedByTeacherId: string,
    note?: string
  ) => {
    setState((prev) => {
      const existingIndex = prev.studentAttendance.findIndex(
        (a) => a.studentId === studentId && a.date === date
      );
      const next = [...prev.studentAttendance];
      if (existingIndex >= 0) {
        next[existingIndex] = {
          ...next[existingIndex],
          status,
          markedByTeacherId,
          note,
        };
      } else {
        next.push({
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          studentId,
          className,
          date,
          status,
          markedByTeacherId,
          note,
        });
      }
      return { ...prev, studentAttendance: next };
    });
  };

  const sendAttendanceReminder = (
    studentId: string,
    className: string,
    message: string,
    sentBy: string
  ) => {
    const today = new Date().toISOString().split('T')[0];
    setState((prev) => ({
      ...prev,
      attendanceReminders: [
        {
          id: `rem-${Date.now()}`,
          studentId,
          className,
          message,
          sentBy,
          sentAt: today,
          acknowledged: false,
        },
        ...prev.attendanceReminders,
      ],
    }));
  };

  const acknowledgeAttendanceReminder = (reminderId: string) => {
    setState((prev) => ({
      ...prev,
      attendanceReminders: prev.attendanceReminders.map((r) =>
        r.id === reminderId ? { ...r, acknowledged: true } : r
      ),
    }));
  };

  const markTeacherAttendance = (
    teacherId: string,
    date: string,
    status: TeacherAttendanceStatus,
    note?: string
  ) => {
    setState((prev) => {
      const existingIndex = prev.teacherAttendance.findIndex(
        (a) => a.teacherId === teacherId && a.date === date
      );
      const next = [...prev.teacherAttendance];
      if (existingIndex >= 0) {
        next[existingIndex] = { ...next[existingIndex], status, note };
      } else {
        next.push({
          id: `tatt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          teacherId,
          date,
          status,
          markedByAdmin: 'Super Admin',
          note,
        });
      }
      return { ...prev, teacherAttendance: next };
    });
  };

  const upsertMark = (
    entry: Omit<MarkEntry, 'id' | 'grade' | 'updatedAt'> & { id?: string }
  ) => {
    const today = new Date().toISOString().split('T')[0];
    const grade = computeGrade(entry.score, entry.maxScore);
    setState((prev) => {
      const existingIndex = prev.marks.findIndex(
        (m) =>
          (entry.id && m.id === entry.id) ||
          (m.studentId === entry.studentId &&
            m.examName === entry.examName &&
            m.subject === entry.subject)
      );
      const next = [...prev.marks];
      if (existingIndex >= 0) {
        next[existingIndex] = {
          ...next[existingIndex],
          ...entry,
          id: next[existingIndex].id,
          grade,
          updatedAt: today,
        };
      } else {
        next.push({
          ...entry,
          id: `mrk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          grade,
          updatedAt: today,
        });
      }
      return { ...prev, marks: next };
    });
  };

  const verifyMark = (markId: string, verified: boolean) => {
    setState((prev) => ({
      ...prev,
      marks: prev.marks.map((m) => (m.id === markId ? { ...m, verifiedByAdmin: verified } : m)),
    }));
  };

  const deleteMark = (markId: string) => {
    setState((prev) => ({
      ...prev,
      marks: prev.marks.filter((m) => m.id !== markId),
    }));
  };

  const addTimetableSlot = (slot: Omit<TimetableSlot, 'id'>) => {
    setState((prev) => ({
      ...prev,
      timetable: [...prev.timetable, { ...slot, id: `tt-${Date.now()}` }],
    }));
  };

  const deleteTimetableSlot = (slotId: string) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((tItem) => tItem.id !== slotId),
    }));
  };

  const addExamSchedule = (item: Omit<ExamScheduleItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      examSchedules: [...prev.examSchedules, { ...item, id: `ex-${Date.now()}` }],
    }));
  };

  const deleteExamSchedule = (examId: string) => {
    setState((prev) => ({
      ...prev,
      examSchedules: prev.examSchedules.filter((e) => e.id !== examId),
    }));
  };

  const addActivity = (item: Omit<ActivityOrCompetition, 'id'>) => {
    setState((prev) => ({
      ...prev,
      activities: [{ ...item, id: `act-${Date.now()}` }, ...prev.activities],
    }));
  };

  const deleteActivity = (activityId: string) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== activityId),
      activityRegistrations: prev.activityRegistrations.filter((r) => r.activityId !== activityId),
    }));
  };

  const toggleActivityRegistration = (activityId: string, studentId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setState((prev) => {
      const exists = prev.activityRegistrations.some(
        (r) => r.activityId === activityId && r.studentId === studentId
      );
      if (exists) {
        return {
          ...prev,
          activityRegistrations: prev.activityRegistrations.filter(
            (r) => !(r.activityId === activityId && r.studentId === studentId)
          ),
        };
      }
      return {
        ...prev,
        activityRegistrations: [
          ...prev.activityRegistrations,
          {
            id: `areg-${Date.now()}`,
            activityId,
            studentId,
            registeredAt: today,
          },
        ],
      };
    });
  };

  const addHomework = (
    hw: Omit<HomeworkAssignment, 'id' | 'assignedDate'> & { assignedDate?: string }
  ) => {
    const today = formatLocalDate(new Date());
    setState((prev) => ({
      ...prev,
      homeworks: [
        {
          ...hw,
          id: `hw-${Date.now()}`,
          assignedDate: hw.assignedDate || today,
        },
        ...prev.homeworks,
      ],
    }));
  };

  const deleteHomework = (homeworkId: string) => {
    setState((prev) => ({
      ...prev,
      homeworks: prev.homeworks.filter((h) => h.id !== homeworkId),
      homeworkSubmissions: prev.homeworkSubmissions.filter((s) => s.homeworkId !== homeworkId),
    }));
  };

  const toggleHomeworkComplete = (homeworkId: string, studentId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setState((prev) => {
      const idx = prev.homeworkSubmissions.findIndex(
        (s) => s.homeworkId === homeworkId && s.studentId === studentId
      );
      const next = [...prev.homeworkSubmissions];
      if (idx >= 0) {
        const nextCompleted = !next[idx].completed;
        next[idx] = {
          ...next[idx],
          completed: nextCompleted,
          completedAt: nextCompleted ? today : undefined,
        };
      } else {
        next.push({
          id: `hsub-${Date.now()}`,
          homeworkId,
          studentId,
          completed: true,
          completedAt: today,
          parentSigned: false,
        });
      }
      return { ...prev, homeworkSubmissions: next };
    });
  };

  const signHomeworkAsParent = (
    homeworkId: string,
    studentId: string,
    parentSignedBy: string,
    parentSignatureDataUrl: string
  ) => {
    const today = new Date().toISOString().split('T')[0];
    setState((prev) => {
      const idx = prev.homeworkSubmissions.findIndex(
        (s) => s.homeworkId === homeworkId && s.studentId === studentId
      );
      const next = [...prev.homeworkSubmissions];
      if (idx >= 0) {
        next[idx] = {
          ...next[idx],
          completed: true,
          completedAt: next[idx].completedAt || today,
          parentSigned: true,
          parentSignedBy,
          parentSignatureDataUrl,
          parentSignedAt: today,
        };
      } else {
        next.push({
          id: `hsub-${Date.now()}`,
          homeworkId,
          studentId,
          completed: true,
          completedAt: today,
          parentSigned: true,
          parentSignedBy,
          parentSignatureDataUrl,
          parentSignedAt: today,
        });
      }
      return { ...prev, homeworkSubmissions: next };
    });
  };

  const addLesson = (lesson: Omit<RecordedLesson, 'id' | 'createdAt'>) => {
    const today = new Date().toISOString().split('T')[0];
    setState((prev) => ({
      ...prev,
      lessons: [{ ...lesson, id: `les-${Date.now()}`, createdAt: today }, ...prev.lessons],
    }));
  };

  const deleteLesson = (lessonId: string) => {
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.filter((l) => l.id !== lessonId),
    }));
  };

  return (
    <SchoolContext.Provider
      value={{
        state,
        session,
        themeId,
        activeTheme,
        setThemeId,
        t,
        loginStudentOrParent,
        registerStudentApplication,
        loginAsTeacher,
        registerTeacherAccount,
        loginAsAdmin,
        quickLaunchPortal,
        setPortalMode,
        logout,
        resetDemoData,
        updateSchoolInfo,
        updateStudent,
        deleteStudent,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        markStudentAttendance,
        sendAttendanceReminder,
        acknowledgeAttendanceReminder,
        markTeacherAttendance,
        upsertMark,
        verifyMark,
        deleteMark,
        addTimetableSlot,
        deleteTimetableSlot,
        addExamSchedule,
        deleteExamSchedule,
        addActivity,
        deleteActivity,
        toggleActivityRegistration,
        addHomework,
        deleteHomework,
        toggleHomeworkComplete,
        signHomeworkAsParent,
        addLesson,
        deleteLesson,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used inside SchoolProvider');
  return ctx;
}
