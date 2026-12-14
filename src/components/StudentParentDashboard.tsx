import React, { useMemo, useState } from 'react';
import {
  Award,
  BellRing,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  GraduationCap,
  Laptop,
  LogOut,
  Mail,
  MapPin,
  PenTool,
  Phone,
  Play,
  Shield,
  Smartphone,
  Trophy,
  User,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import {
  ACTIVITIES_IMAGE,
  formatLocalDate,
  resolveLessonThumbnail,
  shiftLocalDate,
  SUBJECT_IMAGES,
} from '../data/seedData';
import { getSubjectColorStyle } from '../data/themes';
import { HomeworkAssignment, RecordedLesson, Weekday } from '../types/school';
import { AppShell, NavItem } from './AppShell';
import { LessonPlayerModal } from './LessonPlayerModal';
import { SignaturePadModal } from './SignaturePadModal';
import { ThemeColorPicker } from './ThemeColorPicker';

function ProgressRing({
  percent,
  strokeColor,
  label,
}: {
  percent: number;
  strokeColor: string;
  label: string;
}) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56" aria-label={label}>
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="5"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-xs font-bold tabular-nums text-slate-900">{clamped}%</span>
    </div>
  );
}

const WEEKDAYS: Weekday[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function StudentParentDashboard() {
  const {
    state,
    session,
    setPortalMode,
    logout,
    t,
    acknowledgeAttendanceReminder,
    toggleActivityRegistration,
    toggleHomeworkComplete,
    signHomeworkAsParent,
  } = useSchool();

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [hwSelectedSubject, setHwSelectedSubject] = useState<string>('All');
  const [hwCalendarOpen, setHwCalendarOpen] = useState<boolean>(false);
  const [selectedHwDate, setSelectedHwDate] = useState<string>(() => formatLocalDate(new Date()));
  const [hwDatePinnedByUser, setHwDatePinnedByUser] = useState<boolean>(false);
  const [hwCalendarMonth, setHwCalendarMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [failedLessonImgs, setFailedLessonImgs] = useState<Record<string, boolean>>({});
  const [selectedDay, setSelectedDay] = useState<Weekday>('Monday');
  const [selectedExamGroup, setSelectedExamGroup] = useState<string>('');
  const [mobileScheduleTab, setMobileScheduleTab] = useState<'timetable' | 'exams'>('timetable');
  const [activeLesson, setActiveLesson] = useState<RecordedLesson | null>(null);
  const [signingHomework, setSigningHomework] = useState<HomeworkAssignment | null>(null);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>(
    () => formatLocalDate(new Date())
  );
  const [selectedExamFilter, setSelectedExamFilter] = useState<string>('All');

  const student = useMemo(
    () => state.students.find((s) => s.id === session?.userId) ?? state.students[0],
    [state.students, session?.userId]
  );

  const isParent = session?.role === 'parent';
  const isAppMode = session?.portalMode === 'app';

  const unreadReminders = useMemo(
    () =>
      state.attendanceReminders.filter(
        (rem) => rem.studentId === student.id && !rem.acknowledged
      ),
    [state.attendanceReminders, student.id]
  );

  const studentAttendance = useMemo(
    () =>
      state.studentAttendance
        .filter((a) => a.studentId === student.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.studentAttendance, student.id]
  );

  const attendanceStats = useMemo(() => {
    const total = studentAttendance.length;
    const present = studentAttendance.filter((a) => a.status === 'Present').length;
    const late = studentAttendance.filter((a) => a.status === 'Late').length;
    const absent = studentAttendance.filter((a) => a.status === 'Absent').length;
    const pct = total > 0 ? Math.round(((present + late) / total) * 100) : 100;
    return { total, present, late, absent, pct };
  }, [studentAttendance]);

  const studentMarks = useMemo(
    () => state.marks.filter((m) => m.studentId === student.id),
    [state.marks, student.id]
  );

  const examFilterOptions = useMemo(
    () => ['All', ...Array.from(new Set(studentMarks.map((m) => m.examName)))],
    [studentMarks]
  );

  const filteredMarks = useMemo(
    () =>
      selectedExamFilter === 'All'
        ? studentMarks
        : studentMarks.filter((m) => m.examName === selectedExamFilter),
    [studentMarks, selectedExamFilter]
  );

  const attendanceByDate = useMemo(() => {
    const map = new Map<string, (typeof studentAttendance)[number]>();
    studentAttendance.forEach((rec) => map.set(rec.date, rec));
    return map;
  }, [studentAttendance]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay(); // 0 = Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ dateStr: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ dateStr: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ dateStr: `${year}-${mm}-${dd}`, dayNum: d });
    }
    return cells;
  }, [calendarMonth]);

  const selectedDateRecord = attendanceByDate.get(selectedCalendarDate);

  const selectedDateInfo = useMemo(() => {
    const parsed = new Date(`${selectedCalendarDate}T12:00:00`);
    const weekdayName = Number.isNaN(parsed.getTime())
      ? ''
      : parsed.toLocaleDateString('en-US', { weekday: 'long' });
    const formattedLabel = Number.isNaN(parsed.getTime())
      ? selectedCalendarDate
      : parsed.toLocaleDateString('en-US', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
    const markedByTeacher = selectedDateRecord
      ? state.teachers.find((tch) => tch.id === selectedDateRecord.markedByTeacherId)
      : undefined;
    const daySlots = state.timetable
      .filter((slot) => slot.className === student.className && slot.day === weekdayName)
      .sort((a, b) => a.period - b.period)
      .map((slot) => {
        const staffMember = state.teachers.find((tch) => tch.name === slot.teacherName);
        const staffAtt = staffMember
          ? state.teacherAttendance.find(
              (ta) => ta.teacherId === staffMember.id && ta.date === selectedCalendarDate
            )
          : undefined;
        return { slot, staffMember, staffAtt };
      });

    return { weekdayName, formattedLabel, markedByTeacher, daySlots };
  }, [
    selectedCalendarDate,
    selectedDateRecord,
    state.teachers,
    state.timetable,
    state.teacherAttendance,
    student.className,
  ]);

  const averageScore = useMemo(() => {
    if (studentMarks.length === 0) return 0;
    const sum = studentMarks.reduce((acc, m) => acc + (m.score / m.maxScore) * 100, 0);
    return Math.round(sum / studentMarks.length);
  }, [studentMarks]);

  const classLessons = useMemo(
    () => state.lessons.filter((l) => l.className === student.className),
    [state.lessons, student.className]
  );

  const availableSubjects = useMemo(
    () => ['All', ...Array.from(new Set(classLessons.map((l) => l.subject)))],
    [classLessons]
  );

  const filteredLessons = useMemo(() => {
    const list =
      selectedSubject === 'All'
        ? classLessons
        : classLessons.filter((l) => l.subject === selectedSubject);
    return [...list].sort((a, b) => a.unitNumber - b.unitNumber);
  }, [classLessons, selectedSubject]);

  const groupedByUnit = useMemo(() => {
    const map = new Map<string, RecordedLesson[]>();
    filteredLessons.forEach((les) => {
      const key = `${les.subject} · Unit ${les.unitNumber}: ${les.unitTitle}`;
      const existing = map.get(key) ?? [];
      existing.push(les);
      map.set(key, existing);
    });
    return Array.from(map.entries());
  }, [filteredLessons]);

  const classHomeworks = useMemo(
    () =>
      state.homeworks
        .filter((hw) => hw.className === student.className)
        .sort(
          (a, b) =>
            b.assignedDate.localeCompare(a.assignedDate) ||
            state.subjects.indexOf(a.subject) - state.subjects.indexOf(b.subject)
        ),
    [state.homeworks, student.className, state.subjects]
  );

  const homeworkDatesMap = useMemo(() => {
    const map = new Map<string, HomeworkAssignment[]>();
    classHomeworks.forEach((hw) => {
      const list = map.get(hw.assignedDate) ?? [];
      list.push(hw);
      map.set(hw.assignedDate, list);
    });
    return map;
  }, [classHomeworks]);

  const nearestHomeworkDate = useMemo(() => {
    const dates = Array.from(homeworkDatesMap.keys()).sort((a, b) => b.localeCompare(a));
    if (dates.length === 0) return null;
    const todayStr = formatLocalDate(new Date());
    const pastOrToday = dates.find((d) => d <= todayStr);
    return pastOrToday ?? dates[0];
  }, [homeworkDatesMap]);

  // If today has no homework (e.g., Sunday) and user hasn't picked a date yet, show the nearest active homework date
  const effectiveHwDate = useMemo(() => {
    if (hwDatePinnedByUser || homeworkDatesMap.has(selectedHwDate)) {
      return selectedHwDate;
    }
    return nearestHomeworkDate ?? selectedHwDate;
  }, [hwDatePinnedByUser, homeworkDatesMap, selectedHwDate, nearestHomeworkDate]);

  const hwCalendarDays = useMemo(() => {
    const year = hwCalendarMonth.getFullYear();
    const month = hwCalendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ dateStr: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ dateStr: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ dateStr: `${year}-${mm}-${dd}`, dayNum: d });
    }
    return cells;
  }, [hwCalendarMonth]);

  const dayHomeworksAllSubjects = useMemo(
    () =>
      (homeworkDatesMap.get(effectiveHwDate) ?? []).sort(
        (a, b) => state.subjects.indexOf(a.subject) - state.subjects.indexOf(b.subject)
      ),
    [homeworkDatesMap, effectiveHwDate, state.subjects]
  );

  const dayHomeworks = useMemo(
    () =>
      hwSelectedSubject === 'All'
        ? dayHomeworksAllSubjects
        : dayHomeworksAllSubjects.filter((hw) => hw.subject === hwSelectedSubject),
    [dayHomeworksAllSubjects, hwSelectedSubject]
  );

  const unassignedSubjectsForDate = useMemo(() => {
    if (hwSelectedSubject !== 'All') return [];
    const assignedSet = new Set(dayHomeworksAllSubjects.map((hw) => hw.subject));
    return state.subjects.filter((subj) => !assignedSet.has(subj));
  }, [dayHomeworksAllSubjects, hwSelectedSubject, state.subjects]);

  const selectedHwDateLabel = useMemo(() => {
    const parsed = new Date(`${effectiveHwDate}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) {
      return { weekday: '', full: effectiveHwDate, short: effectiveHwDate };
    }
    return {
      weekday: parsed.toLocaleDateString('en-US', { weekday: 'long' }),
      full: parsed.toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      short: parsed.toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    };
  }, [effectiveHwDate]);

  const pendingHomeworkCount = useMemo(() => {
    return classHomeworks.filter((hw) => {
      const sub = state.homeworkSubmissions.find(
        (s) => s.homeworkId === hw.id && s.studentId === student.id
      );
      return !sub?.completed || (hw.requiresParentSignature && !sub?.parentSigned);
    }).length;
  }, [classHomeworks, state.homeworkSubmissions, student.id]);

  const classTimetable = useMemo(
    () =>
      state.timetable
        .filter((slot) => slot.className === student.className && slot.day === selectedDay)
        .sort((a, b) => a.period - b.period),
    [state.timetable, student.className, selectedDay]
  );

  const classExams = useMemo(
    () =>
      state.examSchedules
        .filter((ex) => ex.className === student.className)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [state.examSchedules, student.className]
  );

  const examOverviewList = useMemo(() => {
    const groups = new Map<string, { examName: string; count: number; firstDate: string }>();
    classExams.forEach((ex) => {
      const existing = groups.get(ex.examName);
      if (!existing) {
        groups.set(ex.examName, { examName: ex.examName, count: 1, firstDate: ex.date });
      } else {
        existing.count += 1;
      }
    });
    return Array.from(groups.values());
  }, [classExams]);

  const activeExamTitle =
    selectedExamGroup && examOverviewList.some((e) => e.examName === selectedExamGroup)
      ? selectedExamGroup
      : examOverviewList[0]?.examName || '';

  const activeExamSubjects = useMemo(
    () => classExams.filter((ex) => ex.examName === activeExamTitle),
    [classExams, activeExamTitle]
  );

  const classActivities = useMemo(
    () =>
      state.activities.filter(
        (act) => act.targetClasses.length === 0 || act.targetClasses.includes(student.className)
      ),
    [state.activities, student.className]
  );

  const navItems: NavItem[] = [
    { id: 'overview', label: t('overview'), icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'classes', label: t('onlineClasses'), icon: <BookOpen className="w-4 h-4" /> },
    { id: 'homework', label: t('homework'), icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'attendance', label: t('attendance'), icon: <UserCheck className="w-4 h-4" /> },
    { id: 'marks', label: t('marks'), icon: <Award className="w-4 h-4" /> },
    { id: 'schedules', label: t('timetable'), icon: <Calendar className="w-4 h-4" /> },
    { id: 'activities', label: t('activities'), icon: <Trophy className="w-4 h-4" /> },
    { id: 'profile', label: t('profile'), icon: <User className="w-4 h-4" /> },
  ];

  // Keep Android bottom navigation strictly at 4 full-name tabs
  const appBottomNavItems: NavItem[] = [
    { id: 'overview', label: t('overview'), icon: <GraduationCap className="w-5 h-5" /> },
    { id: 'classes', label: t('onlineClasses'), icon: <BookOpen className="w-5 h-5" /> },
    { id: 'attendance', label: t('attendance'), icon: <UserCheck className="w-5 h-5" /> },
    { id: 'marks', label: t('marks'), icon: <Award className="w-5 h-5" /> },
  ];

  const roleLabel = isParent
    ? `${student.guardianType} Portal (${student.parentName})`
    : 'Student Portal';

  return (
    <AppShell
      title={student.name}
      subtitle={`${student.className} · Roll ${student.rollNumber}`}
      roleLabel={roleLabel}
      navItems={navItems}
      appBottomNavItems={appBottomNavItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      allowAppModeToggle={true}
      onProfileClick={() => setActiveTab('profile')}
    >
      {/* Attendance Reminder Alert from Super Admin */}
      {unreadReminders.length > 0 && (activeTab === 'overview' || activeTab === 'attendance') && (
        <div className="space-y-2">
          {unreadReminders.map((rem) => (
            <div
              key={rem.id}
              className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <BellRing className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-amber-950">
                    Attendance Reminder from {rem.sentBy} · {rem.sentAt}
                  </p>
                  <p className="text-xs text-amber-900 mt-0.5">{rem.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => acknowledgeAttendanceReminder(rem.id)}
                className="px-3 py-1.5 text-xs font-semibold text-amber-950 bg-white border border-amber-300 hover:bg-amber-100 rounded-lg cursor-pointer shrink-0"
              >
                Acknowledge
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'overview' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-5'}>
          {/* Student & Parent Hero Identity Banner */}
          <div
            className={`theme-gradient-bg rounded-2xl shadow-sm ring-1 ring-inset ring-white/15 ${
              isAppMode
                ? 'p-5 flex flex-col gap-3'
                : 'p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5'
            }`}
          >
            <div className="space-y-1.5 min-w-0">
              <p className="text-[11px] font-medium text-white/85 truncate">
                {student.className} · Roll No {student.rollNumber} · {state.schoolInfo.name}
              </p>
              <h2
                className={`${
                  isAppMode ? 'text-xl' : 'text-xl sm:text-2xl'
                } font-bold text-white tracking-tight font-display`}
              >
                {student.name}
              </h2>
              <p className={`${isAppMode ? 'text-xs' : 'text-sm'} text-white/90 truncate`}>
                {student.guardianType}:{' '}
                <span className="font-semibold text-white">{student.parentName}</span>
                {!isAppMode && ` · ${student.parentEmail}`}
              </p>
            </div>

            {!isAppMode && (
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('homework')}
                  className="min-h-[40px] px-4 py-2 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-xl shadow-xs cursor-pointer whitespace-nowrap transition-colors"
                >
                  Homework ({pendingHomeworkCount} Pending)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('classes')}
                  className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl cursor-pointer whitespace-nowrap transition-colors"
                >
                  Online Classes
                </button>
              </div>
            )}
          </div>

          {isAppMode ? (
            <>
              {/* Mobile Dual Progress Ring Cards (Clean Vertical Rhythm, Zero Collision) */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('attendance')}
                  className="bg-white border border-slate-200/90 rounded-2xl p-3.5 flex flex-col justify-between gap-2 text-left active:scale-[0.99] transition-transform cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-1.5 w-full">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-500">Attendance</p>
                      <p className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
                        {attendanceStats.present}/{attendanceStats.total || 1}
                      </p>
                    </div>
                    <ProgressRing
                      percent={attendanceStats.pct}
                      strokeColor="#059669"
                      label="Attendance percentage"
                    />
                  </div>
                  <p className="text-[11px] text-emerald-700 font-semibold truncate w-full">
                    {attendanceStats.absent} Absent · {attendanceStats.late} Late
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('marks')}
                  className="bg-white border border-slate-200/90 rounded-2xl p-3.5 flex flex-col justify-between gap-2 text-left active:scale-[0.99] transition-transform cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-1.5 w-full">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-500">Exam Avg</p>
                      <p className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
                        {studentMarks.length} Papers
                      </p>
                    </div>
                    <ProgressRing
                      percent={averageScore}
                      strokeColor="#2563eb"
                      label="Exam average percentage"
                    />
                  </div>
                  <p className="text-[11px] theme-text-accent font-semibold truncate w-full">
                    View Report Card →
                  </p>
                </button>
              </div>

              {/* Mobile School Modules 4x2 Launcher */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 space-y-3">
                <div className="flex items-center justify-between px-0.5">
                  <h3 className="text-sm font-bold text-slate-900">School Features</h3>
                  <span className="text-[11px] font-medium text-slate-500">All Modules</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('classes')}
                    className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                      <BookOpen className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-800 leading-none whitespace-nowrap">
                      Classes
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('homework')}
                    className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 flex flex-col items-center justify-center gap-2 cursor-pointer relative"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center relative">
                      <ClipboardList className="w-5 h-5" />
                      {pendingHomeworkCount > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                          {pendingHomeworkCount}
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-800 leading-none whitespace-nowrap">
                      Homework
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('attendance')}
                    className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <UserCheck className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-800 leading-none whitespace-nowrap">
                      Attendance
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('marks')}
                    className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                      <Award className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-800 leading-none whitespace-nowrap">
                      Marks
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileScheduleTab('timetable');
                      setActiveTab('schedules');
                    }}
                    className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-violet-50 text-violet-700 flex items-center justify-center">
                      <Clock className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-800 leading-none whitespace-nowrap">
                      Timetable
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileScheduleTab('exams');
                      setActiveTab('schedules');
                    }}
                    className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
                      <Calendar className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-800 leading-none whitespace-nowrap">
                      Exams
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('activities')}
                    className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                      <Trophy className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-800 leading-none whitespace-nowrap">
                      Contests
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
                      <User className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-800 leading-none whitespace-nowrap">
                      ID Card
                    </span>
                  </button>
                </div>
              </div>

              {/* Mobile Compact Feed Cards */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Latest Subject Marks</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('marks')}
                    className="text-xs font-semibold theme-text-accent cursor-pointer"
                  >
                    See All →
                  </button>
                </div>
                {studentMarks.length === 0 ? (
                  <p className="text-xs text-slate-500">No marks recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {studentMarks.slice(0, 3).map((m) => (
                      <div key={m.id} className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{m.subject}</p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">{m.examName}</p>
                        </div>
                        <div className="text-right tabular-nums shrink-0">
                          <p className="text-sm font-bold text-slate-900">
                            {m.score}/{m.maxScore}
                          </p>
                          <p className="text-[11px] font-bold theme-text-accent">Grade {m.grade}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Upcoming Competitions</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('activities')}
                    className="text-xs font-semibold theme-text-accent cursor-pointer"
                  >
                    Register →
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {classActivities.slice(0, 2).map((act) => (
                    <div key={act.id} className="py-3 first:pt-1 last:pb-0 space-y-1">
                      <p className="text-[11px] font-semibold text-teal-700">
                        {act.category} · Event: {act.date} · Last: {act.registrationDeadline}
                      </p>
                      <p className="text-sm font-bold text-slate-900 truncate">{act.title}</p>
                      <p className="text-xs text-slate-500 truncate">
                        Staff: {act.contactStaffName} · {act.venue}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Desktop Website Metric Bento Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">{t('attendanceRate')}</p>
                    <p className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                      {attendanceStats.present}/{attendanceStats.total || 1} Days
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {attendanceStats.absent} Absent · {attendanceStats.late} Late
                    </p>
                  </div>
                  <ProgressRing
                    percent={attendanceStats.pct}
                    strokeColor="#059669"
                    label="Attendance percentage"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('homework')}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl text-left flex flex-col justify-between cursor-pointer transition-colors p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-500">Homework & Sign</p>
                    <span className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                      <PenTool className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="mt-2">
                    <p className="text-lg font-bold text-slate-900 tabular-nums">
                      {classHomeworks.length} Tasks
                    </p>
                    <p className="text-[11px] text-teal-700 font-semibold mt-0.5 truncate">
                      {pendingHomeworkCount} Need Action →
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('schedules')}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl text-left flex flex-col justify-between cursor-pointer transition-colors p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-500">{t('timetable')}</p>
                    <span className="w-8 h-8 rounded-xl theme-soft-surface flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="mt-2">
                    <p className="text-lg font-bold text-slate-900 tabular-nums">
                      {examOverviewList.length} Exams
                    </p>
                    <p className="text-[11px] theme-text-accent font-semibold mt-0.5 truncate">
                      Periods & Exam Dates →
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('activities')}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl text-left flex flex-col justify-between cursor-pointer transition-colors p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-500">Competitions</p>
                    <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Trophy className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="mt-2">
                    <p className="text-lg font-bold text-slate-900 tabular-nums">
                      {classActivities.length} Active
                    </p>
                    <p className="text-[11px] text-amber-700 font-semibold mt-0.5 truncate">
                      Join & Staff Info →
                    </p>
                  </div>
                </button>
              </div>

              {/* Recent Marks & Upcoming Competitions Split */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Latest Subject Marks</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('marks')}
                      className="text-xs font-semibold theme-text-accent hover:underline cursor-pointer"
                    >
                      All Marks →
                    </button>
                  </div>
                  {studentMarks.length === 0 ? (
                    <p className="text-sm text-slate-500">No marks recorded yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {studentMarks.slice(0, 4).map((m) => (
                        <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{m.subject}</p>
                            <p className="text-xs text-slate-500">
                              {m.examName} · {m.verifiedByAdmin ? 'Verified by School' : 'Teacher Entry'}
                            </p>
                          </div>
                          <div className="text-right tabular-nums">
                            <p className="text-sm font-bold text-slate-900">
                              {m.score}/{m.maxScore}
                            </p>
                            <p className="text-xs font-semibold theme-text-accent">Grade {m.grade}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">
                      Upcoming Competitions & Events
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('activities')}
                      className="text-xs font-semibold theme-text-accent hover:underline cursor-pointer"
                    >
                      Explore →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {classActivities.slice(0, 3).map((act) => (
                      <div key={act.id} className="py-3">
                        <p className="text-xs font-medium text-teal-700">
                          {act.category} · Event: {act.date} · Last Date: {act.registrationDeadline}
                        </p>
                        <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                          {act.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          Staff: {act.contactStaffName} · {act.venue}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'classes' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-6'}>
          <div
            className={`bg-white border border-slate-200 rounded-2xl ${
              isAppMode ? 'p-4 space-y-3.5' : 'p-6 space-y-4'
            }`}
          >
            <div>
              <h2 className={`${isAppMode ? 'text-base' : 'text-xl'} font-bold text-slate-900`}>
                Video Lessons & PDF Notes
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {student.className} · Watch recorded lessons & open study notes.
              </p>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {availableSubjects.map((subj) => {
                const subStyle = getSubjectColorStyle(subj);
                const isSelected = selectedSubject === subj;
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setSelectedSubject(subj)}
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isSelected
                        ? subj === 'All'
                          ? 'theme-btn-primary'
                          : `${subStyle.buttonBgClass} text-white`
                        : subj === 'All'
                          ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          : `${subStyle.softBgClass} ${subStyle.textClass} border ${subStyle.borderClass}`
                    }`}
                  >
                    {subj}
                  </button>
                );
              })}
            </div>
          </div>

          {groupedByUnit.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                No recorded lessons uploaded yet for this selection.
              </p>
            </div>
          ) : (
            <div className={isAppMode ? 'space-y-5' : 'space-y-6'}>
              {groupedByUnit.map(([unitHeading, lessons]) => (
                <div key={unitHeading} className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 px-0.5">{unitHeading}</h3>
                  <div
                    className={`grid ${
                      isAppMode ? 'grid-cols-1 gap-3.5' : 'grid-cols-1 md:grid-cols-2 gap-4'
                    }`}
                  >
                    {lessons.map((les) => {
                      const subStyle = getSubjectColorStyle(les.subject);
                      return (
                        <div
                          key={les.id}
                          className={`bg-white border ${subStyle.borderClass} rounded-2xl overflow-hidden flex flex-col justify-between`}
                        >
                          <div className={`relative ${isAppMode ? 'h-36' : 'h-40'} bg-slate-100`}>
                            {!failedLessonImgs[les.id] ? (
                              <img
                                src={
                                  resolveLessonThumbnail(les.thumbnailUrl, les.subject) ||
                                  SUBJECT_IMAGES[les.subject] ||
                                  ACTIVITIES_IMAGE
                                }
                                alt={les.topicTitle}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedLessonImgs((prev) => ({ ...prev, [les.id]: true }))
                                }
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                                <BookOpen className="w-8 h-8 text-white/60" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent flex items-end p-4">
                              <div className="text-white">
                                <p className="text-[11px] font-medium text-white/85">
                                  {les.subject} · {les.duration}
                                </p>
                                <h4 className="text-sm sm:text-base font-bold leading-snug">
                                  {les.topicTitle}
                                </h4>
                              </div>
                            </div>
                          </div>

                          <div className={`${isAppMode ? 'p-4 space-y-3' : 'p-4 space-y-4'} ${subStyle.softBgClass}`}>
                            <p className="text-xs sm:text-sm text-slate-700 line-clamp-2 leading-relaxed">
                              {les.summary}
                            </p>
                            <div
                              className={`flex ${
                                isAppMode
                                  ? 'flex-col items-stretch gap-2.5'
                                  : 'items-center justify-between gap-3'
                              } pt-2.5 border-t border-slate-200/70`}
                            >
                              <span
                                className={`text-xs font-medium truncate ${subStyle.textClass}`}
                              >
                                By {les.teacherName}
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveLesson(les)}
                                className={`min-h-[44px] flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-xl cursor-pointer whitespace-nowrap shrink-0 ${subStyle.buttonBgClass}`}
                              >
                                <Play className="w-4 h-4" />
                                <span>{t('watchLesson')}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'homework' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-4'}>
          {/* Calendar Date Picker & Subject Filter Header */}
          <div
            className={`bg-white border border-slate-200 rounded-2xl ${
              isAppMode ? 'p-4 space-y-3.5' : 'p-5 sm:p-6 space-y-4'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className={`${isAppMode ? 'text-base' : 'text-lg'} font-bold text-slate-900`}>
                  Day-Wise All-Subject Homework
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {student.className} · Tap the calendar to pick a date and view all subject tasks.
                </p>
              </div>
              <p className="text-xs font-semibold text-slate-600 tabular-nums">
                {pendingHomeworkCount > 0
                  ? `${pendingHomeworkCount} Pending`
                  : 'All Up to Date'}
              </p>
            </div>

            {/* Interactive Calendar Trigger Bar */}
            <div
              className={
                isAppMode
                  ? 'space-y-2.5'
                  : 'flex flex-wrap items-center justify-between gap-2.5'
              }
            >
              <div
                className={
                  isAppMode
                    ? 'flex items-center gap-2 w-full'
                    : 'flex items-center gap-1.5 flex-wrap'
                }
              >
                <button
                  type="button"
                  onClick={() => {
                    const base = new Date(`${effectiveHwDate}T12:00:00`);
                    const next = shiftLocalDate(base, -1);
                    setSelectedHwDate(next);
                    setHwDatePinnedByUser(true);
                    const parsedNext = new Date(`${next}T12:00:00`);
                    setHwCalendarMonth(new Date(parsedNext.getFullYear(), parsedNext.getMonth(), 1));
                  }}
                  aria-label="Previous day"
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-700" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!hwCalendarOpen) {
                      const parsed = new Date(`${effectiveHwDate}T12:00:00`);
                      if (!Number.isNaN(parsed.getTime())) {
                        setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
                      }
                    }
                    setHwCalendarOpen((prev) => !prev);
                  }}
                  aria-expanded={hwCalendarOpen}
                  className={`min-h-[40px] inline-flex items-center justify-between gap-2 px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                    isAppMode ? 'flex-1 min-w-0' : ''
                  } ${
                    hwCalendarOpen
                      ? 'theme-btn-primary border-transparent'
                      : 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0 truncate">
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {isAppMode ? selectedHwDateLabel.short : selectedHwDateLabel.full}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      hwCalendarOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const base = new Date(`${effectiveHwDate}T12:00:00`);
                    const next = shiftLocalDate(base, 1);
                    setSelectedHwDate(next);
                    setHwDatePinnedByUser(true);
                    const parsedNext = new Date(`${next}T12:00:00`);
                    setHwCalendarMonth(new Date(parsedNext.getFullYear(), parsedNext.getMonth(), 1));
                  }}
                  aria-label="Next day"
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <ChevronRight className="w-4 h-4 text-slate-700" />
                </button>

                {!isAppMode && (
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      setSelectedHwDate(formatLocalDate(now));
                      setHwDatePinnedByUser(true);
                      setHwCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold theme-soft-surface border rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    Today
                  </button>
                )}
              </div>

              <div className={isAppMode ? 'flex items-center gap-2 w-full' : ''}>
                {isAppMode && (
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      setSelectedHwDate(formatLocalDate(now));
                      setHwDatePinnedByUser(true);
                      setHwCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                    }}
                    className="min-h-[40px] px-4 py-1.5 text-xs font-semibold theme-soft-surface border rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Today
                  </button>
                )}
                <select
                  value={hwSelectedSubject}
                  onChange={(e) => setHwSelectedSubject(e.target.value)}
                  aria-label="Filter homework by subject"
                  className={`${
                    isAppMode ? 'flex-1 min-w-0' : ''
                  } min-h-[40px] px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl`}
                >
                  <option value="All">All Subjects ({state.subjects.length})</option>
                  {state.subjects.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Expandable Monthly Calendar Grid */}
            {hwCalendarOpen && (
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      <span>Homework Assigned</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      <span>All Done</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setHwCalendarMonth(
                          new Date(hwCalendarMonth.getFullYear(), hwCalendarMonth.getMonth() - 1, 1)
                        )
                      }
                      aria-label="Previous month"
                      className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-full cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4 text-slate-700" />
                    </button>
                    <span className="text-xs font-bold text-slate-900 min-w-[84px] text-center">
                      {hwCalendarMonth.toLocaleString('en-US', { month: 'short', year: 'numeric' })}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setHwCalendarMonth(
                          new Date(hwCalendarMonth.getFullYear(), hwCalendarMonth.getMonth() + 1, 1)
                        )
                      }
                      aria-label="Next month"
                      className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-full cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4 text-slate-700" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                    <div key={d} className="py-1">
                      {isAppMode ? d[0] : d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {hwCalendarDays.map((cell, idx) => {
                    if (!cell.dateStr || !cell.dayNum) {
                      return <div key={`hw-empty-${idx}`} className="h-10" />;
                    }
                    const itemsOnDate = homeworkDatesMap.get(cell.dateStr) ?? [];
                    const hasItems = itemsOnDate.length > 0;
                    const allDoneOnDate =
                      hasItems &&
                      itemsOnDate.every((hw) => {
                        const sub = state.homeworkSubmissions.find(
                          (s) => s.homeworkId === hw.id && s.studentId === student.id
                        );
                        return (
                          Boolean(sub?.completed) &&
                          (!hw.requiresParentSignature || Boolean(sub?.parentSigned))
                        );
                      });
                    const isSelected = effectiveHwDate === cell.dateStr;
                    const isToday = cell.dateStr === formatLocalDate(new Date());

                    return (
                      <button
                        key={cell.dateStr}
                        type="button"
                        onClick={() => {
                          setSelectedHwDate(cell.dateStr!);
                          setHwDatePinnedByUser(true);
                          setHwCalendarOpen(false);
                        }}
                        aria-label={`${cell.dateStr}${hasItems ? `, ${itemsOnDate.length} homework items` : ''}`}
                        className={`relative mx-auto w-10 h-10 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                          isSelected
                            ? 'theme-btn-primary font-bold shadow-xs'
                            : hasItems
                              ? allDoneOnDate
                                ? 'bg-emerald-50 text-emerald-900 font-bold hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-950 font-bold hover:bg-amber-100'
                              : isToday
                                ? 'bg-slate-100 text-slate-900 font-bold ring-1 ring-slate-300'
                                : 'text-slate-700 hover:bg-slate-100 font-medium'
                        }`}
                      >
                        <span className="text-xs tabular-nums leading-none">{cell.dayNum}</span>
                        {hasItems && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full mt-1 ${
                              isSelected
                                ? 'bg-white'
                                : allDoneOnDate
                                  ? 'bg-emerald-600'
                                  : 'bg-amber-500'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Selected Date Day-Wise All-Subject Homework List */}
          {dayHomeworks.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
              <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900">
                  No homework assigned on {selectedHwDateLabel.full}
                </p>
                <p className="text-xs text-slate-500">
                  {selectedHwDateLabel.weekday === 'Sunday'
                    ? 'Sunday is a weekly holiday. Select a school day from the calendar to view assigned homework.'
                    : 'No teachers posted homework for this date and filter.'}
                </p>
              </div>
              {nearestHomeworkDate && nearestHomeworkDate !== effectiveHwDate && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedHwDate(nearestHomeworkDate);
                    setHwDatePinnedByUser(true);
                    const parsed = new Date(`${nearestHomeworkDate}T12:00:00`);
                    setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold theme-btn-primary rounded-xl cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>View Homework on {nearestHomeworkDate}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div
                className={`${
                  isAppMode ? 'px-4 py-3' : 'px-6 py-4'
                } bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2`}
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {selectedHwDateLabel.full}
                  </h3>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {dayHomeworks.length} Subject Assignment{dayHomeworks.length === 1 ? '' : 's'}
                    {' · '}
                    {
                      dayHomeworks.filter((hw) =>
                        state.homeworkSubmissions.some(
                          (s) => s.homeworkId === hw.id && s.studentId === student.id && s.completed
                        )
                      ).length
                    }{' '}
                    Completed
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const parsed = new Date(`${effectiveHwDate}T12:00:00`);
                    if (!Number.isNaN(parsed.getTime())) {
                      setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
                    }
                    setHwCalendarOpen(true);
                  }}
                  className="text-xs font-semibold theme-text-accent hover:underline cursor-pointer"
                >
                  Change Date
                </button>
              </div>

              <div className="divide-y divide-slate-200">
                {dayHomeworks.map((hw) => {
                  const sub = state.homeworkSubmissions.find(
                    (s) => s.homeworkId === hw.id && s.studentId === student.id
                  );
                  const subStyle = getSubjectColorStyle(hw.subject);

                  return (
                    <div
                      key={hw.id}
                      className={`${isAppMode ? 'p-4 space-y-3' : 'px-6 py-5 space-y-3'}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span className={`font-bold ${subStyle.textClass}`}>{hw.subject}</span>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-medium text-slate-700">
                              Given by {hw.teacherName}
                            </span>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-slate-500 tabular-nums">Due {hw.dueDate}</span>
                          </div>
                          <h4 className="text-sm sm:text-base font-bold text-slate-900">
                            {hw.title}
                          </h4>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 ${
                            sub?.parentSigned
                              ? 'text-emerald-700'
                              : sub?.completed
                                ? 'text-blue-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {sub?.parentSigned || sub?.completed ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <Clock className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {sub?.parentSigned
                              ? 'Completed & Signed'
                              : sub?.completed
                                ? 'Completed'
                                : 'Pending'}
                          </span>
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {hw.description}
                      </p>

                      {sub?.parentSigned && sub.parentSignatureDataUrl && (
                        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 flex flex-wrap items-center gap-3">
                          <img
                            src={sub.parentSignatureDataUrl}
                            alt={`Digital signature by ${sub.parentSignedBy}`}
                            className="h-12 w-32 bg-white border border-emerald-200 rounded-lg object-contain"
                          />
                          <div className="text-xs">
                            <p className="font-bold text-emerald-900">
                              Digitally Signed by {sub.parentSignedBy}
                            </p>
                            <p className="text-emerald-700 tabular-nums">
                              Signed on {sub.parentSignedAt}
                            </p>
                          </div>
                        </div>
                      )}

                      <div
                        className={
                          isAppMode
                            ? `grid ${
                                hw.requiresParentSignature ? 'grid-cols-2' : 'grid-cols-1'
                              } gap-2.5 pt-1`
                            : 'flex flex-wrap items-center gap-2 pt-1'
                        }
                      >
                        <button
                          type="button"
                          onClick={() => toggleHomeworkComplete(hw.id, student.id)}
                          className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl cursor-pointer transition-colors ${
                            sub?.completed
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>{sub?.completed ? 'Completed' : 'Mark Done'}</span>
                        </button>

                        {hw.requiresParentSignature && (
                          <button
                            type="button"
                            onClick={() => setSigningHomework(hw)}
                            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold theme-btn-primary rounded-xl cursor-pointer"
                          >
                            <PenTool className="w-4 h-4 shrink-0" />
                            <span>
                              {sub?.parentSigned ? 'Signed' : 'Parent Sign'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {unassignedSubjectsForDate.length > 0 && (
                <div
                  className={`${
                    isAppMode ? 'px-4' : 'px-6'
                  } py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500`}
                >
                  No homework assigned on this date for:{' '}
                  <span className="font-medium text-slate-700">
                    {unassignedSubjectsForDate.join(', ')}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-5'}>
          {/* Attendance Summary Header */}
          <div
            className={`bg-white border border-slate-200 rounded-2xl ${
              isAppMode ? 'p-4 space-y-3.5' : 'p-5 flex items-center justify-between gap-6'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <ProgressRing
                percent={attendanceStats.pct}
                strokeColor="#059669"
                label="Overall attendance rate"
              />
              <div>
                <p className="text-xs font-medium text-slate-500">Attendance Overview</p>
                <p className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
                  {attendanceStats.present + attendanceStats.late} / {attendanceStats.total || 1}{' '}
                  Days Attended
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 flex-1 max-w-md">
              <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-xl px-2.5 py-2.5 text-center">
                <p className="text-[11px] font-semibold text-emerald-700">{t('present')}</p>
                <p className="text-lg font-bold text-emerald-800 tabular-nums leading-tight mt-0.5">
                  {attendanceStats.present}
                </p>
              </div>
              <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl px-2.5 py-2.5 text-center">
                <p className="text-[11px] font-semibold text-amber-700">{t('late')}</p>
                <p className="text-lg font-bold text-amber-800 tabular-nums leading-tight mt-0.5">
                  {attendanceStats.late}
                </p>
              </div>
              <div className="bg-red-50/80 border border-red-200/80 rounded-xl px-2.5 py-2.5 text-center">
                <p className="text-[11px] font-semibold text-red-700">{t('absent')}</p>
                <p className="text-lg font-bold text-red-800 tabular-nums leading-tight mt-0.5">
                  {attendanceStats.absent}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Calendar & Date Staff Inspector */}
          <div
            className={`bg-white border border-slate-200 rounded-2xl ${
              isAppMode ? 'p-4 space-y-4' : 'p-6 space-y-5'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className={`${isAppMode ? 'text-sm' : 'text-base'} font-bold text-slate-900`}>
                  Attendance & Staff Calendar
                </h2>
                <p className="text-[11px] text-slate-500">
                  Tap any date to view status & staff schedule
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCalendarMonth(
                      new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                    )
                  }
                  aria-label="Previous month"
                  className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-full cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-700" />
                </button>
                <span className="text-xs font-bold text-slate-900 min-w-[78px] text-center">
                  {calendarMonth.toLocaleString('en-US', { month: 'short', year: 'numeric' })}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCalendarMonth(
                      new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                    )
                  }
                  aria-label="Next month"
                  className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-full cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 text-slate-700" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 px-1 text-[11px] font-medium text-slate-600">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" /> Present
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500" /> Late
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-600" /> Absent
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedCalendarDate(formatLocalDate(now));
                }}
                className="text-[11px] font-bold theme-text-accent hover:underline cursor-pointer"
              >
                Today
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
                <div key={`${d}-${idx}`} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1.5 gap-x-1">
              {calendarDays.map((cell, idx) => {
                if (!cell.dateStr || !cell.dayNum) {
                  return <div key={`empty-${idx}`} className="h-9" />;
                }
                const rec = attendanceByDate.get(cell.dateStr);
                const isSelected = selectedCalendarDate === cell.dateStr;
                const dotColor =
                  rec?.status === 'Present'
                    ? 'bg-emerald-600'
                    : rec?.status === 'Late'
                      ? 'bg-amber-500'
                      : rec?.status === 'Absent'
                        ? 'bg-red-600'
                        : '';
                const unselectedBg =
                  rec?.status === 'Present'
                    ? 'bg-emerald-50 text-emerald-900 font-bold'
                    : rec?.status === 'Late'
                      ? 'bg-amber-50 text-amber-900 font-bold'
                      : rec?.status === 'Absent'
                        ? 'bg-red-50 text-red-900 font-bold'
                        : 'text-slate-700 hover:bg-slate-100 font-medium';

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedCalendarDate(cell.dateStr!)}
                    className={`relative mx-auto ${
                      isAppMode ? 'w-9 h-9' : 'w-10 h-10'
                    } rounded-full flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'theme-btn-primary font-bold shadow-sm'
                        : unselectedBg
                    }`}
                  >
                    <span className="text-xs tabular-nums leading-none">{cell.dayNum}</span>
                    {dotColor && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                          isSelected ? 'bg-white' : dotColor
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected Date Attendance & Staff Details Card */}
            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium text-slate-500">Selected Date</p>
                  <p className="text-sm font-bold text-slate-900">
                    {selectedDateInfo.formattedLabel}
                  </p>
                </div>
                {selectedDateRecord ? (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                      selectedDateRecord.status === 'Present'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedDateRecord.status === 'Late'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {selectedDateRecord.status === 'Present' && (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    {selectedDateRecord.status === 'Late' && <Clock className="w-3.5 h-3.5" />}
                    {selectedDateRecord.status === 'Absent' && <XCircle className="w-3.5 h-3.5" />}
                    <span>{selectedDateRecord.status}</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-200/70 text-slate-600">
                    No Entry
                  </span>
                )}
              </div>

              {selectedDateRecord && (
                <div className="bg-white border border-slate-200/80 rounded-xl px-3 py-2.5 text-xs space-y-1">
                  <p className="text-slate-700">
                    <span className="text-slate-500">Marked by Staff:</span>{' '}
                    <span className="font-bold text-slate-900">
                      {selectedDateInfo.markedByTeacher?.name || 'Class Teacher'}
                    </span>
                  </p>
                  {selectedDateInfo.markedByTeacher && (
                    <p className="text-[11px] text-slate-500">
                      {selectedDateInfo.markedByTeacher.department}
                    </p>
                  )}
                  {selectedDateRecord.note && (
                    <p className="text-[11px] text-slate-600 pt-0.5">
                      Note: <span className="font-semibold">{selectedDateRecord.note}</span>
                    </p>
                  )}
                </div>
              )}

              {/* Staff Handling Classes on Selected Date */}
              <div className="space-y-1.5 pt-1 border-t border-slate-200/80">
                <p className="text-[11px] font-bold text-slate-700">
                  Staff & Subjects on {selectedDateInfo.weekdayName || selectedCalendarDate}
                </p>
                {selectedDateInfo.weekdayName === 'Sunday' ? (
                  <p className="text-xs text-slate-500">
                    Sunday — Weekly school holiday. No classes scheduled.
                  </p>
                ) : selectedDateInfo.daySlots.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No timetable periods scheduled for {student.className} on{' '}
                    {selectedDateInfo.weekdayName}.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {selectedDateInfo.daySlots.map(({ slot, staffAtt }) => (
                      <div
                        key={slot.id}
                        className="bg-white border border-slate-200/70 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">
                            P{slot.period} · {slot.subject}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {slot.teacherName} · {slot.timeRange}
                          </p>
                        </div>
                        {staffAtt && (
                          <span
                            className={`text-[10px] font-bold shrink-0 ${
                              staffAtt.status === 'Present'
                                ? 'text-emerald-700'
                                : staffAtt.status === 'Leave'
                                  ? 'text-amber-700'
                                  : 'text-red-700'
                            }`}
                          >
                            Staff: {staffAtt.status}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className={`${isAppMode ? 'px-4 py-3' : 'px-6 py-4'} border-b border-slate-200`}>
              <h2 className={`${isAppMode ? 'text-sm' : 'text-base'} font-bold text-slate-900`}>
                Daily Attendance Log
              </h2>
            </div>
            {studentAttendance.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No attendance marked yet.</p>
            ) : isAppMode ? (
              <div className="divide-y divide-slate-100">
                {studentAttendance.map((rec) => {
                  const markedStaff = state.teachers.find(
                    (tch) => tch.id === rec.markedByTeacherId
                  );
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => setSelectedCalendarDate(rec.date)}
                      className="w-full text-left px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold tabular-nums text-slate-900">
                          {rec.date}
                        </p>
                        <p className="text-[11px] text-slate-600 truncate mt-0.5">
                          {markedStaff ? markedStaff.name : 'Class Teacher'}
                          {rec.note ? ` · ${rec.note}` : ''}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 ${
                          rec.status === 'Present'
                            ? 'text-emerald-700'
                            : rec.status === 'Late'
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        {rec.status === 'Present' && <CheckCircle2 className="w-4 h-4" />}
                        {rec.status === 'Late' && <Clock className="w-4 h-4" />}
                        {rec.status === 'Absent' && <XCircle className="w-4 h-4" />}
                        <span>{rec.status}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Marked By Staff</th>
                      <th className="px-6 py-3">Teacher Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studentAttendance.map((rec) => {
                      const markedStaff = state.teachers.find(
                        (tch) => tch.id === rec.markedByTeacherId
                      );
                      return (
                        <tr key={rec.id} className="hover:bg-slate-50/60">
                          <td className="px-6 py-3.5 font-mono text-xs tabular-nums text-slate-800">
                            {rec.date}
                          </td>
                          <td className="px-6 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                rec.status === 'Present'
                                  ? 'text-emerald-700'
                                  : rec.status === 'Late'
                                    ? 'text-amber-700'
                                    : 'text-red-700'
                              }`}
                            >
                              {rec.status === 'Present' && <CheckCircle2 className="w-3.5 h-3.5" />}
                              {rec.status === 'Late' && <Clock className="w-3.5 h-3.5" />}
                              {rec.status === 'Absent' && <XCircle className="w-3.5 h-3.5" />}
                              <span>{rec.status}</span>
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-xs font-medium text-slate-700">
                            {markedStaff?.name || 'Class Teacher'}
                          </td>
                          <td className="px-6 py-3.5 text-xs text-slate-600">{rec.note || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'marks' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className={`${isAppMode ? 'p-4' : 'px-6 py-4'} border-b border-slate-200 space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Marks Entered for Exams · CBSE Report Card
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Automatically synced from teacher exam entries and school verification
                </p>
              </div>
              <span className="text-sm font-bold theme-text-accent tabular-nums">
                Overall Average: {averageScore}%
              </span>
            </div>

            {examFilterOptions.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {examFilterOptions.map((examOpt) => (
                  <button
                    key={examOpt}
                    type="button"
                    onClick={() => setSelectedExamFilter(examOpt)}
                    className={`${isAppMode ? 'min-h-[38px]' : ''} px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedExamFilter === examOpt
                        ? 'theme-btn-primary'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {examOpt === 'All' ? 'All Exams' : examOpt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredMarks.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No exam marks published yet.</p>
          ) : isAppMode ? (
            <div className="divide-y divide-slate-100">
              {filteredMarks.map((m) => (
                <div key={m.id} className="p-4 flex items-center justify-between gap-4 min-h-[64px]">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      {m.examName} · {m.verifiedByAdmin ? t('verified') : t('pendingReview')}
                    </p>
                    <p className="text-sm font-bold text-slate-900 truncate">{m.subject}</p>
                    {m.remarks && (
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{m.remarks}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-base font-bold text-slate-900">
                      {m.score}/{m.maxScore}
                    </p>
                    <p className="text-xs font-bold theme-text-accent">Grade {m.grade}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Exam</th>
                    <th className="px-6 py-3">Subject</th>
                    <th className="px-6 py-3 text-right">Score</th>
                    <th className="px-6 py-3">CBSE Grade</th>
                    <th className="px-6 py-3">Verification</th>
                    <th className="px-6 py-3">Teacher Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMarks.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5 text-xs font-medium text-slate-700">
                        {m.examName}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-900">{m.subject}</td>
                      <td className="px-6 py-3.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                        {m.score} / {m.maxScore}
                      </td>
                      <td className="px-6 py-3.5 font-bold theme-text-accent">{m.grade}</td>
                      <td className="px-6 py-3.5 text-xs font-semibold">
                        {m.verifiedByAdmin ? (
                          <span className="text-emerald-700 inline-flex items-center gap-1">
                            <ClipboardCheck className="w-3.5 h-3.5" />
                            {t('verified')}
                          </span>
                        ) : (
                          <span className="text-amber-700">{t('pendingReview')}</span>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-600">{m.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'schedules' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-6'}>
          {isAppMode && (
            <div className="bg-white border border-slate-200 rounded-2xl p-1.5 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setMobileScheduleTab('timetable')}
                className={`min-h-[42px] text-xs font-bold rounded-xl cursor-pointer transition-colors ${
                  mobileScheduleTab === 'timetable'
                    ? 'theme-btn-primary shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Class Timetable
              </button>
              <button
                type="button"
                onClick={() => setMobileScheduleTab('exams')}
                className={`min-h-[42px] text-xs font-bold rounded-xl cursor-pointer transition-colors ${
                  mobileScheduleTab === 'exams'
                    ? 'theme-btn-primary shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Exam Dates ({examOverviewList.length})
              </button>
            </div>
          )}

          {/* Day-wise Class Timetable with Staff Name */}
          {(!isAppMode || mobileScheduleTab === 'timetable') && (
            <div
              className={`bg-white border border-slate-200 rounded-2xl ${
                isAppMode ? 'p-4 space-y-3.5' : 'p-6 space-y-4'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className={`${isAppMode ? 'text-base' : 'text-base'} font-bold text-slate-900`}>
                    Day-Wise Class Timetable · {student.className}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    08:45 AM – 03:30 PM · Subject & Staff assigned
                  </p>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 w-full sm:w-auto">
                  {WEEKDAYS.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap cursor-pointer ${
                        selectedDay === day
                          ? 'theme-btn-primary'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              {classTimetable.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">No classes scheduled on {selectedDay}.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {classTimetable.map((slot) => (
                    <div
                      key={slot.id}
                      className="py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                          P{slot.period} · {slot.timeRange} · {slot.room}
                        </p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                          {slot.subject}
                        </p>
                        {isAppMode && (
                          <p className="text-xs font-semibold theme-text-accent mt-0.5">
                            {slot.teacherName}
                          </p>
                        )}
                      </div>
                      {!isAppMode && (
                        <p className="text-xs font-semibold theme-text-accent shrink-0">
                          {slot.teacherName}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Exam Schedule: Exam-List-First -> Subject-Wise Schedule */}
          {(!isAppMode || mobileScheduleTab === 'exams') && (
            <div
              className={`bg-white border border-slate-200 rounded-2xl ${
                isAppMode ? 'p-4 space-y-3.5' : 'p-6 space-y-4'
              }`}
            >
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Exam Timetable · {student.className}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select an examination to view subject dates, timings, and syllabus.
                </p>
              </div>

              {examOverviewList.length === 0 ? (
                <p className="text-sm text-slate-500">No upcoming exams scheduled.</p>
              ) : (
                <>
                  <div
                    className={`grid ${
                      isAppMode ? 'grid-cols-1 gap-2.5' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'
                    }`}
                  >
                    {examOverviewList.map((group) => {
                      const selected = activeExamTitle === group.examName;
                      return (
                        <button
                          key={group.examName}
                          type="button"
                          onClick={() => setSelectedExamGroup(group.examName)}
                          className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            selected
                              ? 'theme-btn-primary border-transparent'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-900'
                          }`}
                        >
                          <p className="text-sm font-bold truncate">{group.examName}</p>
                          <p
                            className={`text-xs mt-0.5 tabular-nums ${
                              selected ? 'text-white/85' : 'text-slate-500'
                            }`}
                          >
                            {group.count} Subject(s) · Starts {group.firstDate}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="divide-y divide-slate-100 pt-2 border-t border-slate-200">
                    {activeExamSubjects.map((ex) => (
                      <div
                        key={ex.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-xs font-semibold theme-text-accent">
                            {ex.examName} · {ex.room}
                          </p>
                          <p className="text-sm font-bold text-slate-900 mt-0.5">{ex.subject}</p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            Syllabus: {ex.syllabusUnits}
                          </p>
                        </div>
                        <div className="sm:text-right tabular-nums shrink-0">
                          <p className="text-xs font-bold text-slate-900">{ex.date}</p>
                          <p className="text-xs text-slate-500">{ex.timeRange}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'activities' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-4'}>
          <div className={`bg-white border border-slate-200 rounded-2xl ${isAppMode ? 'p-4' : 'p-6'}`}>
            <h2 className={`${isAppMode ? 'text-base' : 'text-lg'} font-bold text-slate-900`}>
              Competitions & Mentor Programs
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Check registration deadlines, contact staff coordinators, and register to participate.
            </p>
          </div>

          <div className={`grid grid-cols-1 ${isAppMode ? 'gap-3.5' : 'gap-4'}`}>
            {classActivities.map((act) => {
              const isRegistered = state.activityRegistrations.some(
                (r) => r.activityId === act.id && r.studentId === student.id
              );
              const totalRegs = state.activityRegistrations.filter(
                (r) => r.activityId === act.id
              ).length;

              return (
                <div
                  key={act.id}
                  className={`bg-white border border-slate-200 rounded-2xl ${
                    isAppMode ? 'p-4 space-y-3' : 'p-6 space-y-2.5'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-1.5">
                    <p className="text-xs font-semibold text-teal-700">
                      {act.category} · Event: {act.date} · {act.deadlineOrTime}
                    </p>
                    <span className="text-xs font-semibold text-amber-700 tabular-nums">
                      Last Date: {act.registrationDeadline}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{act.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {act.description}
                  </p>
                  <div className="text-xs text-slate-500 space-y-1">
                    <p>
                      Venue: {act.venue} · Organizer: {act.organizer}
                    </p>
                    <p className="text-slate-700 font-medium">
                      Contact Staff: <span className="font-bold">{act.contactStaffName}</span> ·{' '}
                      <a
                        href={`tel:${act.contactStaffPhone}`}
                        className="tabular-nums theme-text-accent font-semibold hover:underline"
                      >
                        {act.contactStaffPhone}
                      </a>
                    </p>
                  </div>

                  <div
                    className={`pt-3 border-t border-slate-100 flex ${
                      isAppMode
                        ? 'flex-col items-stretch gap-2.5'
                        : 'flex-wrap items-center justify-between gap-3'
                    }`}
                  >
                    <span className="text-xs text-slate-500 tabular-nums">
                      {totalRegs} student(s) participating
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleActivityRegistration(act.id, student.id)}
                      className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer ${
                        isRegistered ? 'bg-emerald-700 text-white' : 'theme-btn-primary'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isRegistered ? 'Registered' : 'Participate'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-6'}>
          {/* Digital CBSE Student ID Card */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div
              className={`theme-gradient-bg ${
                isAppMode
                  ? 'p-5 flex flex-col gap-3'
                  : 'p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-lg font-bold text-white shrink-0">
                  {student.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-white/85 truncate">
                    {state.schoolInfo.affiliationBoard}
                  </p>
                  <h2 className="text-lg font-bold text-white mt-0.5 truncate">{student.name}</h2>
                  <p className="text-xs text-white/90 tabular-nums mt-0.5">
                    {student.className} · Roll {student.rollNumber} · AY{' '}
                    {state.schoolInfo.academicYear}
                  </p>
                </div>
              </div>
              <div
                className={`${
                  isAppMode ? 'text-left' : 'text-left sm:text-right'
                } text-white/90 text-xs`}
              >
                <p className="font-semibold text-white">
                  CBSE Student ID:{' '}
                  <span className="font-mono tabular-nums">{student.id.toUpperCase()}</span>
                </p>
              </div>
            </div>

            <div
              className={
                isAppMode
                  ? 'divide-y divide-slate-100'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 p-6'
              }
            >
              <div className={isAppMode ? 'px-4 py-3.5' : ''}>
                <p className="text-xs font-medium text-slate-500">
                  {student.guardianType} Name
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-1 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{student.parentName}</span>
                </p>
              </div>
              <div className={isAppMode ? 'px-4 py-3.5' : ''}>
                <p className="text-xs font-medium text-slate-500">Unified Login Email</p>
                <p className="text-sm font-semibold text-slate-900 mt-1 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">{student.parentEmail}</span>
                </p>
              </div>
              <div className={isAppMode ? 'px-4 py-3.5' : ''}>
                <p className="text-xs font-medium text-slate-500">Phone Number</p>
                <p className="text-sm font-semibold text-slate-900 tabular-nums mt-1 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{student.parentPhone}</span>
                </p>
              </div>
              <div className={isAppMode ? 'px-4 py-3.5' : ''}>
                <p className="text-xs font-medium text-slate-500">Date of Birth & Blood Group</p>
                <p className="text-sm font-semibold text-slate-900 tabular-nums mt-1">
                  {student.dob} · {student.bloodGroup}
                </p>
              </div>
              <div className={isAppMode ? 'px-4 py-3.5' : 'sm:col-span-2'}>
                <p className="text-xs font-medium text-slate-500">Residential Address</p>
                <p className="text-sm font-semibold text-slate-900 mt-1 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>{student.address}</span>
                </p>
              </div>
            </div>
          </div>

          {/* App Preferences & Account Controls */}
          <div
            className={`bg-white border border-slate-200 rounded-2xl ${
              isAppMode ? 'p-4 space-y-4' : 'p-6 space-y-5'
            }`}
          >
            <h3 className="text-base font-bold text-slate-900">App Theme & Preferences</h3>

            <div
              className={`grid ${
                isAppMode ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-2 gap-5'
              }`}
            >
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-600">Select App Color Theme</p>
                <ThemeColorPicker />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-600">Layout Mode</p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPortalMode(isAppMode ? 'web' : 'app')}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    {isAppMode ? (
                      <>
                        <Laptop className="w-3.5 h-3.5" />
                        <span>{t('webView')}</span>
                      </>
                    ) : (
                      <>
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>{t('appView')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div
              className={`pt-4 border-t border-slate-200 ${
                isAppMode
                  ? 'flex flex-col items-stretch gap-3'
                  : 'flex items-center justify-between gap-3'
              }`}
            >
              <p className="text-xs text-slate-500">School: {state.schoolInfo.name}</p>
              <button
                type="button"
                onClick={logout}
                className="min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('signOut')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeLesson && (
        <LessonPlayerModal lesson={activeLesson} onClose={() => setActiveLesson(null)} />
      )}

      {signingHomework && (
        <SignaturePadModal
          homeworkTitle={`${signingHomework.subject} — ${signingHomework.title}`}
          defaultSignerName={student.parentName}
          onConfirm={(signerName, signatureDataUrl) => {
            signHomeworkAsParent(signingHomework.id, student.id, signerName, signatureDataUrl);
            setSigningHomework(null);
          }}
          onClose={() => setSigningHomework(null)}
        />
      )}
    </AppShell>
  );
}
