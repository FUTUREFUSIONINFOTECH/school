import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Clock,
  FileText,
  GraduationCap,
  Info,
  Laptop,
  LogOut,
  Mail,
  PenTool,
  Phone,
  Play,
  Plus,
  Smartphone,
  Trash2,
  Trophy,
  Upload,
  User,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import {
  formatLocalDate,
  getWeekdayFromDate,
  resolveLessonThumbnail,
  shiftLocalDate,
  SUBJECT_IMAGES,
} from '../data/seedData';
import { AttendanceStatus, RecordedLesson, Weekday } from '../types/school';
import { saveUploadedVideo } from '../utils/mediaStorage';
import { AppShell, NavItem } from './AppShell';
import { LessonPlayerModal } from './LessonPlayerModal';
import { ThemeColorPicker } from './ThemeColorPicker';

const EXAM_NAMES = [
  'Monthly Assessment (December)',
  'Periodic Test 1 (PT-1)',
  'Half-Yearly Examination',
  'Periodic Test 2 (PT-2)',
  'CBSE Pre-Board Examination I',
  'Annual Board Assessment',
];

const WEEKDAYS: Weekday[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function TeacherDashboard() {
  const {
    state,
    session,
    setPortalMode,
    logout,
    t,
    markStudentAttendance,
    upsertMark,
    addLesson,
    deleteLesson,
    addHomework,
    deleteHomework,
  } = useSchool();

  const teacher = useMemo(
    () => state.teachers.find((item) => item.id === session?.userId) ?? state.teachers[0],
    [state.teachers, session?.userId]
  );

  const hasAssignedClasses = teacher.assignedClasses.length > 0;
  const availableClasses = hasAssignedClasses ? teacher.assignedClasses : state.classes;
  const availableSubjects = teacher.subjects.length > 0 ? teacher.subjects : state.subjects;

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedClass, setSelectedClass] = useState<string>(
    teacher.assignedClasses[0] || state.classes[0] || 'Grade 10-A'
  );
  const [attendanceDate, setAttendanceDate] = useState<string>(
    () => formatLocalDate(new Date())
  );
  const [attendanceSubTab, setAttendanceSubTab] = useState<'students' | 'faculty'>('students');
  const [facultyCalMonth, setFacultyCalMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedFacultyDate, setSelectedFacultyDate] = useState<string>(
    () => formatLocalDate(new Date())
  );
  const [attendanceSavedMsg, setAttendanceSavedMsg] = useState<string>('');

  // Marks state
  const [markExam, setMarkExam] = useState<string>(EXAM_NAMES[0]);
  const [markSubject, setMarkSubject] = useState<string>(availableSubjects[0] || 'Mathematics');
  const [draftScores, setDraftScores] = useState<Record<string, { score: string; remarks: string }>>(
    {}
  );
  const [marksSavedMsg, setMarksSavedMsg] = useState<string>('');

  // Homework state (Calendar date-based, all subjects)
  const [hwClass, setHwClass] = useState<string>(availableClasses[0] || 'Grade 10-A');
  const [hwSubject, setHwSubject] = useState<string>(availableSubjects[0] || 'Mathematics');
  const [hwAssignedDate, setHwAssignedDate] = useState<string>(() => formatLocalDate(new Date()));
  const [hwFilterDate, setHwFilterDate] = useState<string | 'All'>(() =>
    formatLocalDate(new Date())
  );
  const [hwDatePinnedByUser, setHwDatePinnedByUser] = useState<boolean>(false);
  const [hwCalendarOpen, setHwCalendarOpen] = useState<boolean>(false);
  const [hwCalendarMonth, setHwCalendarMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [hwFilterSubject, setHwFilterSubject] = useState<string>('All');
  const [hwTitle, setHwTitle] = useState<string>('');
  const [hwDescription, setHwDescription] = useState<string>('');
  const [hwDueDate, setHwDueDate] = useState<string>(() => shiftLocalDate(new Date(), 3));
  const [hwRequireSig, setHwRequireSig] = useState<boolean>(true);
  const [hwSavedMsg, setHwSavedMsg] = useState<string>('');
  const [expandedHwId, setExpandedHwId] = useState<string | null>(null);
  const [showMobileHwForm, setShowMobileHwForm] = useState<boolean>(false);

  // Schedule state (Day-wise + Exam-list-first)
  const [selectedDay, setSelectedDay] = useState<Weekday>('Monday');
  const [selectedExamName, setSelectedExamName] = useState<string>('');
  const [mobileScheduleTab, setMobileScheduleTab] = useState<
    'timetable' | 'exams' | 'competitions'
  >('timetable');
  const [showMobileLessonForm, setShowMobileLessonForm] = useState<boolean>(false);

  // Lesson upload state
  const [lessonClass, setLessonClass] = useState<string>(availableClasses[0] || 'Grade 10-A');
  const [lessonSubject, setLessonSubject] = useState<string>(availableSubjects[0] || 'Mathematics');
  const [unitNumber, setUnitNumber] = useState<number>(1);
  const [unitTitle, setUnitTitle] = useState<string>('');
  const [topicTitle, setTopicTitle] = useState<string>('');
  const [duration, setDuration] = useState<string>('15:00');
  const [videoType, setVideoType] = useState<'interactive' | 'youtube' | 'mp4'>('interactive');
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [keyPointsText, setKeyPointsText] = useState<string>('');
  const [pdfTitle, setPdfTitle] = useState<string>('Unit_Study_Notes.pdf');
  const [pdfContent, setPdfContent] = useState<string>('');
  const [pdfFileUrl, setPdfFileUrl] = useState<string>('');
  const [uploadMsg, setUploadMsg] = useState<string>('');
  const [previewLesson, setPreviewLesson] = useState<RecordedLesson | null>(null);

  useEffect(() => {
    if (teacher.assignedClasses.length > 0 && !teacher.assignedClasses.includes(selectedClass)) {
      setSelectedClass(teacher.assignedClasses[0]);
      setHwClass(teacher.assignedClasses[0]);
      setLessonClass(teacher.assignedClasses[0]);
    }
    if (teacher.subjects.length > 0 && !teacher.subjects.includes(markSubject)) {
      setMarkSubject(teacher.subjects[0]);
      setHwSubject(teacher.subjects[0]);
      setLessonSubject(teacher.subjects[0]);
    }
  }, [teacher.id, teacher.assignedClasses, teacher.subjects, selectedClass, markSubject]);

  const isAppMode = session?.portalMode === 'app';

  const myStudents = useMemo(
    () =>
      hasAssignedClasses
        ? state.students.filter((s) => teacher.assignedClasses.includes(s.className))
        : [],
    [state.students, teacher.assignedClasses, hasAssignedClasses]
  );

  const classStudents = useMemo(
    () =>
      hasAssignedClasses
        ? state.students.filter((s) => s.className === selectedClass)
        : [],
    [state.students, selectedClass, hasAssignedClasses]
  );

  const myLessons = useMemo(
    () =>
      hasAssignedClasses
        ? state.lessons.filter((l) => teacher.assignedClasses.includes(l.className))
        : state.lessons.filter((l) => l.teacherId === teacher.id),
    [state.lessons, teacher.assignedClasses, teacher.id, hasAssignedClasses]
  );

  const myHomeworks = useMemo(
    () =>
      state.homeworks
        .filter(
          (hw) => hw.teacherId === teacher.id || teacher.assignedClasses.includes(hw.className)
        )
        .sort(
          (a, b) =>
            b.assignedDate.localeCompare(a.assignedDate) ||
            state.subjects.indexOf(a.subject) - state.subjects.indexOf(b.subject)
        ),
    [state.homeworks, teacher.id, teacher.assignedClasses, state.subjects]
  );

  const teacherHomeworkDatesMap = useMemo(() => {
    const map = new Map<string, typeof myHomeworks>();
    myHomeworks.forEach((hw) => {
      const list = map.get(hw.assignedDate) ?? [];
      list.push(hw);
      map.set(hw.assignedDate, list);
    });
    return map;
  }, [myHomeworks]);

  const nearestTeacherHwDate = useMemo(() => {
    const dates = Array.from(teacherHomeworkDatesMap.keys()).sort((a, b) => b.localeCompare(a));
    if (dates.length === 0) return null;
    const todayStr = formatLocalDate(new Date());
    return dates.find((d) => d <= todayStr) ?? dates[0];
  }, [teacherHomeworkDatesMap]);

  const effectiveTeacherHwDate = useMemo(() => {
    if (hwFilterDate === 'All') return 'All';
    if (hwDatePinnedByUser || teacherHomeworkDatesMap.has(hwFilterDate)) {
      return hwFilterDate;
    }
    return nearestTeacherHwDate ?? hwFilterDate;
  }, [hwFilterDate, hwDatePinnedByUser, teacherHomeworkDatesMap, nearestTeacherHwDate]);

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

  const filteredTeacherHomeworks = useMemo(
    () =>
      myHomeworks.filter((hw) => {
        const matchDate =
          effectiveTeacherHwDate === 'All' || hw.assignedDate === effectiveTeacherHwDate;
        const matchSubject = hwFilterSubject === 'All' || hw.subject === hwFilterSubject;
        return matchDate && matchSubject;
      }),
    [myHomeworks, effectiveTeacherHwDate, hwFilterSubject]
  );

  const activeHwDateLabel = useMemo(() => {
    if (effectiveTeacherHwDate === 'All') return 'All Assigned Dates';
    const parsed = new Date(`${effectiveTeacherHwDate}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return effectiveTeacherHwDate;
    return parsed.toLocaleDateString('en-US', {
      weekday: isAppMode ? 'short' : 'long',
      day: 'numeric',
      month: 'short',
      ...(isAppMode ? {} : { year: 'numeric' }),
    });
  }, [effectiveTeacherHwDate, isAppMode]);

  const dayTimetable = useMemo(
    () =>
      state.timetable
        .filter(
          (slot) =>
            slot.day === selectedDay &&
            (slot.teacherName === teacher.name || teacher.assignedClasses.includes(slot.className))
        )
        .sort((a, b) => a.period - b.period),
    [state.timetable, selectedDay, teacher.name, teacher.assignedClasses]
  );

  const teacherExams = useMemo(
    () =>
      state.examSchedules
        .filter(
          (ex) => !hasAssignedClasses || teacher.assignedClasses.includes(ex.className)
        )
        .sort((a, b) => a.date.localeCompare(b.date)),
    [state.examSchedules, teacher.assignedClasses, hasAssignedClasses]
  );

  const examNamesList = useMemo(
    () => Array.from(new Set(teacherExams.map((ex) => ex.examName))),
    [teacherExams]
  );

  const activeExamName =
    selectedExamName && examNamesList.includes(selectedExamName)
      ? selectedExamName
      : examNamesList[0] || '';

  const activeExamPapers = useMemo(
    () => teacherExams.filter((ex) => ex.examName === activeExamName),
    [teacherExams, activeExamName]
  );

  const myAttendanceHistory = useMemo(
    () =>
      state.teacherAttendance
        .filter((a) => a.teacherId === teacher.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.teacherAttendance, teacher.id]
  );

  const facultyAttByDate = useMemo(() => {
    const map = new Map<string, (typeof myAttendanceHistory)[number]>();
    myAttendanceHistory.forEach((rec) => map.set(rec.date, rec));
    return map;
  }, [myAttendanceHistory]);

  const facultyCalDays = useMemo(() => {
    const year = facultyCalMonth.getFullYear();
    const month = facultyCalMonth.getMonth();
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
  }, [facultyCalMonth]);

  const selectedFacultyDateInfo = useMemo(() => {
    const parsed = new Date(`${selectedFacultyDate}T12:00:00`);
    const weekdayName = Number.isNaN(parsed.getTime())
      ? ''
      : parsed.toLocaleDateString('en-US', { weekday: 'long' });
    const formattedLabel = Number.isNaN(parsed.getTime())
      ? selectedFacultyDate
      : parsed.toLocaleDateString('en-US', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
    const record = facultyAttByDate.get(selectedFacultyDate);
    const scheduledPeriods = state.timetable
      .filter(
        (slot) =>
          slot.day === weekdayName &&
          (slot.teacherName === teacher.name || teacher.assignedClasses.includes(slot.className))
      )
      .sort((a, b) => a.period - b.period);

    return { weekdayName, formattedLabel, record, scheduledPeriods };
  }, [
    selectedFacultyDate,
    facultyAttByDate,
    state.timetable,
    teacher.name,
    teacher.assignedClasses,
  ]);

  const classAttendanceStats = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let unmarked = 0;
    classStudents.forEach((stu) => {
      const rec = state.studentAttendance.find(
        (a) => a.studentId === stu.id && a.date === attendanceDate
      );
      if (!rec) unmarked += 1;
      else if (rec.status === 'Present') present += 1;
      else if (rec.status === 'Late') late += 1;
      else absent += 1;
    });
    return { present, late, absent, unmarked };
  }, [classStudents, state.studentAttendance, attendanceDate]);

  const shiftAttendanceDate = (deltaDays: number) => {
    const parsed = new Date(`${attendanceDate}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return;
    setAttendanceDate(shiftLocalDate(parsed, deltaDays));
  };

  const teacherInitials = useMemo(() => {
    const parts = teacher.name
      .replace(/^(Dr\.|Mrs\.|Mr\.|Ms\.)\s+/i, '')
      .trim()
      .split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }, [teacher.name]);

  const getAttendanceForStudent = (studentId: string): AttendanceStatus | null => {
    const rec = state.studentAttendance.find(
      (a) => a.studentId === studentId && a.date === attendanceDate
    );
    return rec ? rec.status : null;
  };

  const handleMarkAllPresent = () => {
    classStudents.forEach((stu) => {
      markStudentAttendance(stu.id, selectedClass, attendanceDate, 'Present', teacher.id);
    });
    setAttendanceSavedMsg(
      `Attendance updated in calendar view for all ${classStudents.length} students (${attendanceDate}).`
    );
    setTimeout(() => setAttendanceSavedMsg(''), 3000);
  };

  const handleSingleAttendance = (studentId: string, status: AttendanceStatus) => {
    markStudentAttendance(studentId, selectedClass, attendanceDate, status, teacher.id);
    setAttendanceSavedMsg('Attendance updated and synced to Student, Parent & Admin portals.');
    setTimeout(() => setAttendanceSavedMsg(''), 2500);
  };

  const handleSaveStudentMark = (studentId: string) => {
    const existingMark = state.marks.find(
      (m) => m.studentId === studentId && m.examName === markExam && m.subject === markSubject
    );
    const draft = draftScores[studentId];
    const scoreVal = Number(draft?.score ?? existingMark?.score ?? 0);
    const clampedScore = Math.max(0, Math.min(100, isNaN(scoreVal) ? 0 : scoreVal));
    const remarksVal = draft?.remarks ?? existingMark?.remarks ?? '';

    upsertMark({
      id: existingMark?.id,
      studentId,
      className: selectedClass,
      examName: markExam,
      subject: markSubject,
      score: clampedScore,
      maxScore: 100,
      remarks: remarksVal,
      enteredByTeacherId: teacher.id,
      verifiedByAdmin: existingMark?.verifiedByAdmin ?? false,
    });
    setMarksSavedMsg(`Marks entered for ${markExam} · ${markSubject}.`);
    setTimeout(() => setMarksSavedMsg(''), 3000);
  };

  const handleSaveAllMarks = () => {
    let savedCount = 0;
    classStudents.forEach((stu) => {
      const existingMark = state.marks.find(
        (m) => m.studentId === stu.id && m.examName === markExam && m.subject === markSubject
      );
      const draft = draftScores[stu.id];
      if (!draft && !existingMark) return;
      const scoreVal = Number(draft?.score ?? existingMark?.score ?? 0);
      const clampedScore = Math.max(0, Math.min(100, isNaN(scoreVal) ? 0 : scoreVal));
      const remarksVal = draft?.remarks ?? existingMark?.remarks ?? '';
      upsertMark({
        id: existingMark?.id,
        studentId: stu.id,
        className: selectedClass,
        examName: markExam,
        subject: markSubject,
        score: clampedScore,
        maxScore: 100,
        remarks: remarksVal,
        enteredByTeacherId: teacher.id,
        verifiedByAdmin: existingMark?.verifiedByAdmin ?? false,
      });
      savedCount++;
    });
    setMarksSavedMsg(
      savedCount > 0
        ? `Marks saved for ${savedCount} student(s) in ${markExam}.`
        : 'Enter scores in the table below, then save.'
    );
    setTimeout(() => setMarksSavedMsg(''), 3500);
  };

  const handleCreateHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim() || !hwAssignedDate) return;
    const assignedDay = getWeekdayFromDate(hwAssignedDate);
    addHomework({
      className: hwClass,
      subject: hwSubject,
      day: assignedDay,
      assignedDate: hwAssignedDate,
      title: hwTitle.trim(),
      description: hwDescription.trim() || 'Complete the assigned questions in your notebook.',
      dueDate: hwDueDate,
      teacherId: teacher.id,
      teacherName: teacher.name,
      requiresParentSignature: hwRequireSig,
    });
    setHwTitle('');
    setHwDescription('');
    setHwFilterDate(hwAssignedDate);
    setHwDatePinnedByUser(true);
    const parsed = new Date(`${hwAssignedDate}T12:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
    }
    setHwSavedMsg(
      `Homework published for ${hwAssignedDate} (${assignedDay}) · ${hwClass} (${hwSubject}).`
    );
    setTimeout(() => setHwSavedMsg(''), 3500);
  };

  const handlePdfFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfTitle(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPdfFileUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const storedUrl = await saveUploadedVideo(file);
    setVideoType('mp4');
    setVideoUrl(storedUrl);
  };

  const handlePublishLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unitTitle.trim() || !topicTitle.trim()) return;
    addLesson({
      className: lessonClass,
      subject: lessonSubject,
      unitNumber,
      unitTitle: unitTitle.trim(),
      topicTitle: topicTitle.trim(),
      duration: duration || '15:00',
      teacherId: teacher.id,
      teacherName: teacher.name,
      videoType,
      videoUrl: videoUrl.trim(),
      thumbnailUrl: resolveLessonThumbnail(SUBJECT_IMAGES[lessonSubject], lessonSubject),
      summary: summary.trim() || `Recorded lesson on ${topicTitle.trim()}.`,
      keyPoints: keyPointsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      pdfTitle: pdfTitle.trim() || `Unit_${unitNumber}_Notes.pdf`,
      pdfContent: pdfContent.trim() || `Unit ${unitNumber}: ${unitTitle}\nTopic: ${topicTitle}`,
      pdfFileUrl: pdfFileUrl || undefined,
    });
    setUnitTitle('');
    setTopicTitle('');
    setVideoUrl('');
    setSummary('');
    setKeyPointsText('');
    setPdfContent('');
    setPdfFileUrl('');
    setUploadMsg(`Published to ${lessonClass} · ${lessonSubject} student library.`);
    setTimeout(() => setUploadMsg(''), 3500);
  };

  const navItems: NavItem[] = [
    { id: 'overview', label: t('myClasses'), icon: <Users className="w-4 h-4" /> },
    { id: 'attendance', label: t('attendance'), icon: <UserCheck className="w-4 h-4" /> },
    { id: 'marks', label: t('marks'), icon: <Award className="w-4 h-4" /> },
    { id: 'homework', label: t('homework'), icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'lessons', label: t('uploadLessons'), icon: <Upload className="w-4 h-4" /> },
    { id: 'schedules', label: t('timetable'), icon: <Calendar className="w-4 h-4" /> },
    { id: 'profile', label: t('profile'), icon: <User className="w-4 h-4" /> },
  ];

  // Keep Android bottom nav strictly at 4 clear tabs with full labels
  const appBottomNavItems: NavItem[] = [
    { id: 'overview', label: t('myClasses'), icon: <Users className="w-5 h-5" /> },
    { id: 'attendance', label: t('attendance'), icon: <UserCheck className="w-5 h-5" /> },
    { id: 'marks', label: t('marks'), icon: <Award className="w-5 h-5" /> },
    { id: 'homework', label: t('homework'), icon: <ClipboardList className="w-5 h-5" /> },
  ];

  return (
    <AppShell
      title={teacher.name}
      subtitle={`${teacher.department} · ${
        teacher.assignedClasses.length > 0
          ? teacher.assignedClasses.join(', ')
          : 'Awaiting Class Assignment'
      }`}
      roleLabel="Teacher Portal"
      navItems={navItems}
      appBottomNavItems={appBottomNavItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      allowAppModeToggle={true}
      onProfileClick={() => setActiveTab('profile')}
    >
      {!hasAssignedClasses && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3.5 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900">
            <p className="font-bold">Awaiting Class & Subject Assignment from Super Admin</p>
            <p className="mt-0.5">
              Your faculty profile is registered. Once the Super Admin assigns your classes and
              subjects under Teachers & Staff, your students and class registers will populate here.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-5'}>
          {/* Faculty Hero Banner */}
          <div
            className={`theme-gradient-bg rounded-2xl text-white shadow-sm ring-1 ring-inset ring-white/15 ${
              isAppMode ? 'p-5' : 'p-5 sm:p-6'
            }`}
          >
            <div
              className={`flex flex-col ${
                isAppMode ? 'gap-2.5' : 'sm:flex-row sm:items-center justify-between gap-5'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-medium text-white/85 truncate">
                  {state.schoolInfo.affiliationBoard} · {teacher.employeeCode}
                </p>
                <h2
                  className={`${
                    isAppMode ? 'text-lg' : 'text-xl sm:text-2xl'
                  } font-bold tracking-tight font-display truncate`}
                >
                  {teacher.name}
                </h2>
                <p className="text-xs text-white/90 truncate">
                  {teacher.department} ·{' '}
                  {teacher.assignedClasses.length > 0
                    ? teacher.assignedClasses.join(', ')
                    : 'No classes assigned yet'}
                </p>
              </div>
              {!isAppMode && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('attendance')}
                    className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-white text-slate-900 rounded-xl shadow-xs hover:bg-slate-100 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    Mark Attendance
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('lessons')}
                    className="min-h-[40px] px-3.5 py-2 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl cursor-pointer whitespace-nowrap transition-colors"
                  >
                    Upload Video
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('schedules')}
                    className="min-h-[40px] px-3.5 py-2 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl cursor-pointer whitespace-nowrap transition-colors"
                  >
                    Timetable & Exams
                  </button>
                </div>
              )}
            </div>
          </div>

          <div
            className={`grid ${
              isAppMode ? 'grid-cols-2 gap-3' : 'grid-cols-2 lg:grid-cols-4 gap-4'
            }`}
          >
            <div
              className={`bg-white border border-slate-200 rounded-2xl ${
                isAppMode ? 'p-4' : 'p-4 sm:p-5'
              } flex flex-col justify-between gap-2`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">
                  Assigned Classes
                </p>
                <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums leading-tight">
                  {teacher.assignedClasses.length}
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-1">
                  {teacher.assignedClasses.join(', ') || 'Pending Admin'}
                </p>
              </div>
            </div>

            <div
              className={`bg-white border border-slate-200 rounded-2xl ${
                isAppMode ? 'p-4' : 'p-4 sm:p-5'
              } flex flex-col justify-between gap-2`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">My Students</p>
                <span className="w-8 h-8 rounded-xl theme-soft-surface flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold theme-text-accent tabular-nums leading-tight">
                  {myStudents.length}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">Handled sections</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('homework')}
              className={`bg-white border border-slate-200 rounded-2xl text-left hover:border-slate-300 transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                isAppMode ? 'p-4' : 'p-4 sm:p-5'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">
                  Homework Tasks
                </p>
                <span className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                  <ClipboardList className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold text-teal-700 tabular-nums leading-tight">
                  {myHomeworks.length}
                </p>
                <p className="text-[11px] text-teal-700 font-semibold mt-1">
                  Parent Signs →
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('lessons')}
              className={`bg-white border border-slate-200 rounded-2xl text-left hover:border-slate-300 transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                isAppMode ? 'p-4' : 'p-4 sm:p-5'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">
                  Uploaded Videos
                </p>
                <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums leading-tight">
                  {myLessons.length}
                </p>
                <p className="text-[11px] theme-text-accent font-semibold mt-1">
                  Video Library →
                </p>
              </div>
            </button>
          </div>

          {isAppMode ? (
            /* Android All-Teacher-Tools App Launcher */
            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 space-y-3">
              <div className="flex items-center justify-between px-0.5">
                <h3 className="text-sm font-bold text-slate-900">Faculty Workspace Tools</h3>
                <span className="text-[11px] font-medium text-slate-500">Quick Access</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAttendanceSubTab('students');
                    setActiveTab('attendance');
                  }}
                  className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 active:bg-slate-100 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <UserCheck className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-800 leading-tight text-center whitespace-nowrap">
                    Attendance
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('marks')}
                  className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 active:bg-slate-100 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                    <Award className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-800 leading-tight text-center whitespace-nowrap">
                    Marks
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('homework')}
                  className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 active:bg-slate-100 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                    <ClipboardList className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-800 leading-tight text-center whitespace-nowrap">
                    Homework
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('lessons')}
                  className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 active:bg-slate-100 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-800 leading-tight text-center whitespace-nowrap">
                    Videos
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileScheduleTab('timetable');
                    setActiveTab('schedules');
                  }}
                  className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 active:bg-slate-100 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-violet-50 text-violet-700 flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-800 leading-tight text-center whitespace-nowrap">
                    Timetable
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileScheduleTab('exams');
                    setActiveTab('schedules');
                  }}
                  className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 active:bg-slate-100 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-800 leading-tight text-center whitespace-nowrap">
                    Exams
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileScheduleTab('competitions');
                    setActiveTab('schedules');
                  }}
                  className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 active:bg-slate-100 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                    <Trophy className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-800 leading-tight text-center whitespace-nowrap">
                    Contests
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="min-h-[72px] py-2 px-1 rounded-xl hover:bg-slate-50 active:bg-slate-100 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
                    <User className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-800 leading-tight text-center whitespace-nowrap">
                    Faculty ID
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('marks')}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-left hover:border-slate-300 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl theme-soft-surface flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">Enter Exam Marks</p>
                    <p className="text-xs text-slate-500 truncate">Monthly, PT, Pre-Board</p>
                  </div>
                </div>
                <span className="text-xs font-semibold theme-text-accent shrink-0">Open →</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('lessons')}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-left hover:border-slate-300 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">Videos & Notes</p>
                    <p className="text-xs text-slate-500 truncate">Upload class videos & PDFs</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-indigo-700 shrink-0">Upload →</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('schedules')}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-left hover:border-slate-300 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">Timetable & Exams</p>
                    <p className="text-xs text-slate-500 truncate">Day-wise periods & exams</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-teal-700 shrink-0">View →</span>
              </button>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div
              className={`${
                isAppMode ? 'px-4 py-3.5' : 'px-5 sm:px-6 py-4'
              } border-b border-slate-200 flex items-center justify-between gap-3`}
            >
              <div className="min-w-0">
                <h2 className={`${isAppMode ? 'text-sm' : 'text-base'} font-bold text-slate-900 truncate`}>
                  Students in My Classes
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                  {teacher.name} · {selectedClass}
                </p>
              </div>
              {hasAssignedClasses && (
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="min-h-[38px] px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl shrink-0"
                >
                  {teacher.assignedClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {classStudents.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No students in assigned classes yet.
              </p>
            ) : isAppMode ? (
              <div className="divide-y divide-slate-100">
                {classStudents.map((stu) => (
                  <div key={stu.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        <span className="font-mono text-xs theme-text-accent tabular-nums mr-1.5">
                          #{stu.rollNumber}
                        </span>
                        {stu.name}
                      </p>
                      <p className="text-xs text-slate-600 truncate mt-0.5">
                        {stu.guardianType}: {stu.parentName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{stu.parentEmail}</p>
                    </div>
                    <a
                      href={`tel:${stu.parentPhone}`}
                      aria-label={`Call ${stu.parentName}`}
                      className="w-11 h-11 rounded-full theme-soft-surface flex items-center justify-center shrink-0"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3">Roll</th>
                      <th className="px-6 py-3">Student Name</th>
                      <th className="px-6 py-3">Parent / Guardian</th>
                      <th className="px-6 py-3">Parent Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {classStudents.map((stu) => (
                      <tr key={stu.id} className="hover:bg-slate-50/60">
                        <td className="px-6 py-3.5 font-mono text-xs font-bold tabular-nums theme-text-accent">
                          {stu.rollNumber}
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-slate-900">{stu.name}</td>
                        <td className="px-6 py-3.5 text-slate-600">
                          {stu.guardianType}: {stu.parentName}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-500">
                          {stu.parentPhone} · {stu.parentEmail}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-5'}>
          {/* Attendance Mode Segmented Switcher */}
          <div className={`bg-white border border-slate-200 rounded-2xl ${isAppMode ? 'p-1.5 grid grid-cols-2 gap-1.5' : 'p-1 grid grid-cols-2 gap-1'}`}>
            <button
              type="button"
              onClick={() => setAttendanceSubTab('students')}
              className={`${isAppMode ? 'min-h-[42px]' : 'min-h-[40px]'} text-xs font-bold rounded-xl cursor-pointer transition-colors ${
                attendanceSubTab === 'students'
                  ? 'theme-btn-primary shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Class Attendance
            </button>
            <button
              type="button"
              onClick={() => setAttendanceSubTab('faculty')}
              className={`${isAppMode ? 'min-h-[42px]' : 'min-h-[40px]'} text-xs font-bold rounded-xl cursor-pointer transition-colors ${
                attendanceSubTab === 'faculty'
                  ? 'theme-btn-primary shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Faculty Attendance
            </button>
          </div>

          {attendanceSubTab === 'students' ? (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div
                className={`${
                  isAppMode ? 'p-4 space-y-3.5' : 'px-6 py-4 space-y-3.5'
                } border-b border-slate-200`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className={`${isAppMode ? 'text-base' : 'text-base'} font-bold text-slate-900`}>
                      Mark Attendance · {selectedClass}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Syncs immediately to Student, Parent & Admin calendars.
                    </p>
                  </div>

                  {!isAppMode && (
                    <button
                      type="button"
                      disabled={classStudents.length === 0}
                      onClick={handleMarkAllPresent}
                      className="min-h-[40px] px-4 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 rounded-xl cursor-pointer whitespace-nowrap"
                    >
                      Mark All Present
                    </button>
                  )}
                </div>

                {/* Class Selector Chips */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {availableClasses.map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      disabled={!hasAssignedClasses}
                      onClick={() => setSelectedClass(cls)}
                      className={`${isAppMode ? 'min-h-[38px] px-3.5' : 'min-h-[34px] px-3'} py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        selectedClass === cls
                          ? 'theme-btn-primary'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>

                {/* Date Navigation Bar */}
                {isAppMode ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => shiftAttendanceDate(-1)}
                        aria-label="Previous day"
                        className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4 text-slate-700" />
                      </button>
                      <input
                        type="date"
                        value={attendanceDate}
                        onChange={(e) => setAttendanceDate(e.target.value)}
                        className="flex-1 min-w-0 h-10 px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => shiftAttendanceDate(1)}
                        aria-label="Next day"
                        className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 text-slate-700" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAttendanceDate(formatLocalDate(new Date()))}
                        className="min-h-[42px] px-3.5 text-xs font-bold theme-soft-surface border rounded-xl cursor-pointer shrink-0"
                      >
                        Today
                      </button>
                      <button
                        type="button"
                        disabled={classStudents.length === 0}
                        onClick={handleMarkAllPresent}
                        className="flex-1 min-h-[42px] px-3.5 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Mark All {classStudents.length} Present</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => shiftAttendanceDate(-1)}
                        aria-label="Previous day"
                        className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4 text-slate-700" />
                      </button>
                      <input
                        type="date"
                        value={attendanceDate}
                        onChange={(e) => setAttendanceDate(e.target.value)}
                        className="flex-1 min-w-0 min-h-[38px] px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => shiftAttendanceDate(1)}
                        aria-label="Next day"
                        className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 text-slate-700" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttendanceDate(formatLocalDate(new Date()))}
                        className="min-h-[38px] px-2.5 text-[11px] font-bold theme-soft-surface rounded-xl cursor-pointer shrink-0"
                      >
                        Today
                      </button>
                    </div>
                  </div>
                )}

                {/* Live Counter Strip */}
                <div className={`grid grid-cols-4 ${isAppMode ? 'gap-2' : 'gap-1.5'} text-center`}>
                  <div className="bg-emerald-50 border border-emerald-200/80 rounded-xl py-2 px-1">
                    <p className="text-[11px] font-semibold text-emerald-700">Present</p>
                    <p className="text-base font-bold text-emerald-800 tabular-nums mt-0.5">
                      {classAttendanceStats.present}
                    </p>
                  </div>
                  <div className="bg-amber-50 border border-amber-200/80 rounded-xl py-2 px-1">
                    <p className="text-[11px] font-semibold text-amber-700">Late</p>
                    <p className="text-base font-bold text-amber-800 tabular-nums mt-0.5">
                      {classAttendanceStats.late}
                    </p>
                  </div>
                  <div className="bg-red-50 border border-red-200/80 rounded-xl py-2 px-1">
                    <p className="text-[11px] font-semibold text-red-700">Absent</p>
                    <p className="text-base font-bold text-red-800 tabular-nums mt-0.5">
                      {classAttendanceStats.absent}
                    </p>
                  </div>
                  <div className="bg-slate-100 border border-slate-200 rounded-xl py-2 px-1">
                    <p className="text-[11px] font-semibold text-slate-600">Left</p>
                    <p className="text-base font-bold text-slate-800 tabular-nums mt-0.5">
                      {classAttendanceStats.unmarked}
                    </p>
                  </div>
                </div>
              </div>

              {attendanceSavedMsg && (
                <div className="mx-4 sm:mx-6 mt-3.5 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl">
                  {attendanceSavedMsg}
                </div>
              )}

              {classStudents.length === 0 ? (
                <p className="p-6 text-sm text-slate-500">
                  No students found for attendance in your assigned classes.
                </p>
              ) : (
                <div
                  className={
                    isAppMode ? 'p-4 space-y-3' : 'divide-y divide-slate-100 p-4 sm:p-5'
                  }
                >
                  {classStudents.map((stu) => {
                    const current = getAttendanceForStudent(stu.id);
                    return (
                      <div
                        key={stu.id}
                        className={
                          isAppMode
                            ? 'bg-slate-50/80 border border-slate-200/90 rounded-2xl p-3.5 space-y-3'
                            : 'py-3 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5'
                        }
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              <span className="font-mono text-xs theme-text-accent mr-1.5 tabular-nums">
                                #{stu.rollNumber}
                              </span>
                              {stu.name}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">
                              {stu.guardianType}: {stu.parentName}
                            </p>
                          </div>
                          {current && (
                            <span
                              className={`text-xs font-bold shrink-0 ${
                                current === 'Present'
                                  ? 'text-emerald-700'
                                  : current === 'Late'
                                    ? 'text-amber-700'
                                    : 'text-red-700'
                              }`}
                            >
                              {current}
                            </span>
                          )}
                        </div>

                        <div
                          className={`grid grid-cols-3 ${
                            isAppMode ? 'gap-2' : 'sm:flex items-center gap-2'
                          }`}
                        >
                          {(['Present', 'Late', 'Absent'] as AttendanceStatus[]).map(
                            (statusOption) => {
                              const active = current === statusOption;
                              const activeCls =
                                statusOption === 'Present'
                                  ? 'bg-emerald-700 text-white shadow-xs'
                                  : statusOption === 'Late'
                                    ? 'bg-amber-600 text-white shadow-xs'
                                    : 'bg-red-600 text-white shadow-xs';
                              return (
                                <button
                                  key={statusOption}
                                  type="button"
                                  onClick={() => handleSingleAttendance(stu.id, statusOption)}
                                  className={`${
                                    isAppMode
                                      ? 'min-h-[44px] px-2 bg-white border border-slate-200'
                                      : 'min-h-[44px] sm:min-h-[38px] px-3 bg-slate-100'
                                  } py-2 text-xs font-semibold rounded-xl cursor-pointer transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 ${
                                    active
                                      ? `${activeCls} border-transparent`
                                      : 'text-slate-700 hover:bg-slate-200'
                                  }`}
                                >
                                  {statusOption === 'Present' && (
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                  {statusOption === 'Late' && (
                                    <Clock className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                  {statusOption === 'Absent' && (
                                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                  <span>{statusOption}</span>
                                </button>
                              );
                            }
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Teacher Own Faculty Attendance Calendar + Teaching Schedule on Date */
            <div className={`bg-white border border-slate-200 rounded-2xl ${isAppMode ? 'p-4' : 'p-3.5 sm:p-6'} space-y-4`}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className={`${isAppMode ? 'text-base' : 'text-base'} font-bold text-slate-900 truncate`}>
                    Faculty Attendance Calendar
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tap any date to view verification &amp; periods
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setFacultyCalMonth(
                        new Date(facultyCalMonth.getFullYear(), facultyCalMonth.getMonth() - 1, 1)
                      )
                    }
                    aria-label="Previous month"
                    className="w-9 h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-700" />
                  </button>
                  <span className="text-xs font-bold text-slate-900 min-w-[72px] text-center">
                    {facultyCalMonth.toLocaleString('en-US', { month: 'short', year: 'numeric' })}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFacultyCalMonth(
                        new Date(facultyCalMonth.getFullYear(), facultyCalMonth.getMonth() + 1, 1)
                      )
                    }
                    aria-label="Next month"
                    className="w-9 h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-700" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
                  <div key={`${d}-${idx}`} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-y-1.5 gap-x-1">
                {facultyCalDays.map((cell, idx) => {
                  if (!cell.dateStr || !cell.dayNum) {
                    return <div key={`fempty-${idx}`} className="h-9" />;
                  }
                  const rec = facultyAttByDate.get(cell.dateStr);
                  const isSelected = selectedFacultyDate === cell.dateStr;
                  const dotColor =
                    rec?.status === 'Present'
                      ? 'bg-emerald-600'
                      : rec?.status === 'Leave'
                        ? 'bg-amber-500'
                        : rec?.status === 'Absent'
                          ? 'bg-red-600'
                          : '';
                  const unselectedBg =
                    rec?.status === 'Present'
                      ? 'bg-emerald-50 text-emerald-900 font-bold'
                      : rec?.status === 'Leave'
                        ? 'bg-amber-50 text-amber-900 font-bold'
                        : rec?.status === 'Absent'
                          ? 'bg-red-50 text-red-900 font-bold'
                          : 'text-slate-700 hover:bg-slate-100 font-medium';
                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => setSelectedFacultyDate(cell.dateStr!)}
                      className={`relative mx-auto ${
                        isAppMode ? 'w-9 h-9' : 'w-10 h-10'
                      } rounded-full flex flex-col items-center justify-center transition-all cursor-pointer ${
                        isSelected ? 'theme-btn-primary font-bold shadow-sm' : unselectedBg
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

              {/* Selected Date Detail */}
              <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">Selected Date</p>
                    <p className="text-sm font-bold text-slate-900">
                      {selectedFacultyDateInfo.formattedLabel}
                    </p>
                  </div>
                  {selectedFacultyDateInfo.record ? (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                        selectedFacultyDateInfo.record.status === 'Present'
                          ? 'bg-emerald-100 text-emerald-800'
                          : selectedFacultyDateInfo.record.status === 'Leave'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {selectedFacultyDateInfo.record.status}
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-200/70 text-slate-600">
                      No Entry
                    </span>
                  )}
                </div>

                {selectedFacultyDateInfo.record && (
                  <p className="text-xs text-slate-700 bg-white border border-slate-200/80 rounded-xl px-3 py-2">
                    Verified by{' '}
                    <span className="font-bold">
                      {selectedFacultyDateInfo.record.markedByAdmin}
                    </span>
                    {selectedFacultyDateInfo.record.note
                      ? ` · ${selectedFacultyDateInfo.record.note}`
                      : ''}
                  </p>
                )}

                <div className="space-y-1.5 pt-1 border-t border-slate-200/80">
                  <p className="text-[11px] font-bold text-slate-700">
                    My Scheduled Periods ({selectedFacultyDateInfo.weekdayName})
                  </p>
                  {selectedFacultyDateInfo.weekdayName === 'Sunday' ? (
                    <p className="text-xs text-slate-500">Sunday — Weekly holiday.</p>
                  ) : selectedFacultyDateInfo.scheduledPeriods.length === 0 ? (
                    <p className="text-xs text-slate-500">No periods scheduled on this day.</p>
                  ) : (
                    selectedFacultyDateInfo.scheduledPeriods.map((slot) => (
                      <div
                        key={slot.id}
                        className="bg-white border border-slate-200/70 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">
                            P{slot.period} · {slot.className} — {slot.subject}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {slot.timeRange} · {slot.room}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold theme-text-accent shrink-0">
                          {slot.teacherName}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'marks' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div
            className={`${
              isAppMode ? 'p-4 space-y-3.5' : 'px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4'
            } border-b border-slate-200`}
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Enter &amp; Update Student Marks
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Marks sync automatically to report cards &amp; Super Admin ledger.
              </p>
            </div>
            {isAppMode ? (
              <div className="w-full space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    aria-label="Select class"
                    className="w-full h-11 px-3 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl"
                  >
                    {availableClasses.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                  <select
                    value={markSubject}
                    onChange={(e) => setMarkSubject(e.target.value)}
                    aria-label="Select subject"
                    className="w-full h-11 px-3 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl"
                  >
                    {availableSubjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  value={markExam}
                  onChange={(e) => setMarkExam(e.target.value)}
                  aria-label="Select exam"
                  className="w-full h-11 px-3 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl"
                >
                  {EXAM_NAMES.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={classStudents.length === 0}
                  onClick={handleSaveAllMarks}
                  className="w-full min-h-[44px] px-4 py-2 text-xs font-bold theme-btn-primary disabled:opacity-50 rounded-xl cursor-pointer whitespace-nowrap"
                >
                  Save All Exam Marks
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl"
                >
                  {availableClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
                <select
                  value={markExam}
                  onChange={(e) => setMarkExam(e.target.value)}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl"
                >
                  {EXAM_NAMES.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </select>
                <select
                  value={markSubject}
                  onChange={(e) => setMarkSubject(e.target.value)}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl"
                >
                  {availableSubjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={classStudents.length === 0}
                  onClick={handleSaveAllMarks}
                  className="min-h-[42px] px-3.5 py-2 text-xs font-semibold theme-btn-primary disabled:opacity-50 rounded-xl cursor-pointer whitespace-nowrap"
                >
                  Save All Exam Marks
                </button>
              </div>
            )}
          </div>

          {marksSavedMsg && (
            <div className="mx-4 sm:mx-6 mt-4 px-4 py-2.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded-xl">
              {marksSavedMsg}
            </div>
          )}

          {classStudents.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No students in assigned classes yet.
            </p>
          ) : isAppMode ? (
            <div className="divide-y divide-slate-100">
              {classStudents.map((stu) => {
                const existing = state.marks.find(
                  (m) =>
                    m.studentId === stu.id &&
                    m.examName === markExam &&
                    m.subject === markSubject
                );
                const draft = draftScores[stu.id];
                const scoreStr = draft?.score ?? (existing ? String(existing.score) : '');
                const remarksStr = draft?.remarks ?? existing?.remarks ?? '';

                return (
                  <div key={stu.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          <span className="font-mono text-xs theme-text-accent tabular-nums mr-1.5">
                            #{stu.rollNumber}
                          </span>
                          {stu.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {markExam} · {markSubject}
                        </p>
                      </div>
                      {existing && (
                        <span className="text-xs font-bold text-emerald-700 tabular-nums shrink-0">
                          {existing.score}/100 ({existing.grade})
                        </span>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={scoreStr}
                            onChange={(e) =>
                              setDraftScores((prev) => ({
                                ...prev,
                                [stu.id]: { score: e.target.value, remarks: remarksStr },
                              }))
                            }
                            placeholder="0-100"
                            className="w-24 h-11 px-3 py-1.5 text-sm font-semibold bg-slate-50 border border-slate-300 rounded-xl tabular-nums"
                          />
                          <span className="text-xs font-semibold text-slate-500">/ 100</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSaveStudentMark(stu.id)}
                          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-bold theme-btn-primary rounded-xl cursor-pointer shrink-0"
                        >
                          <Check className="w-4 h-4" />
                          <span>{t('save')}</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={remarksStr}
                        onChange={(e) =>
                          setDraftScores((prev) => ({
                            ...prev,
                            [stu.id]: { score: scoreStr, remarks: e.target.value },
                          }))
                        }
                        placeholder="Add feedback note..."
                        className="w-full h-11 px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Roll</th>
                    <th className="px-6 py-3">Student</th>
                    <th className="px-6 py-3">Score (/100)</th>
                    <th className="px-6 py-3">Remarks</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classStudents.map((stu) => {
                    const existing = state.marks.find(
                      (m) =>
                        m.studentId === stu.id &&
                        m.examName === markExam &&
                        m.subject === markSubject
                    );
                    const draft = draftScores[stu.id];
                    const scoreStr = draft?.score ?? (existing ? String(existing.score) : '');
                    const remarksStr = draft?.remarks ?? existing?.remarks ?? '';

                    return (
                      <tr key={stu.id}>
                        <td className="px-6 py-3.5 font-mono text-xs font-bold tabular-nums theme-text-accent">
                          {stu.rollNumber}
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-slate-900">{stu.name}</td>
                        <td className="px-6 py-3.5">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={scoreStr}
                            onChange={(e) =>
                              setDraftScores((prev) => ({
                                ...prev,
                                [stu.id]: { score: e.target.value, remarks: remarksStr },
                              }))
                            }
                            placeholder="0-100"
                            className="w-24 px-2.5 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
                          />
                        </td>
                        <td className="px-6 py-3.5">
                          <input
                            type="text"
                            value={remarksStr}
                            onChange={(e) =>
                              setDraftScores((prev) => ({
                                ...prev,
                                [stu.id]: { score: scoreStr, remarks: e.target.value },
                              }))
                            }
                            placeholder="Add feedback note..."
                            className="w-full min-w-[180px] px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                          />
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleSaveStudentMark(stu.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold theme-btn-primary rounded-lg cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{t('save')}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'homework' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-6'}>
          {isAppMode && (
            <button
              type="button"
              onClick={() => setShowMobileHwForm((prev) => !prev)}
              className="w-full min-h-[44px] px-4 py-2.5 text-xs font-bold theme-btn-primary rounded-2xl flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              {showMobileHwForm ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  <span>Hide Assign Homework Form</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Assign Day-Wise Homework</span>
                </>
              )}
            </button>
          )}

          {(!isAppMode || showMobileHwForm) && (
            <form
              onSubmit={handleCreateHomework}
              className={`bg-white border border-slate-200 rounded-2xl ${
                isAppMode ? 'p-4 space-y-3.5' : 'p-6 space-y-4'
              }`}
            >
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Assign Day-Wise Homework (All Subjects)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pick an assigned date and subject; students and parents view it directly in their
                  calendar day view.
                </p>
              </div>

            {hwSavedMsg && (
              <div className="px-4 py-2.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl">
                {hwSavedMsg}
              </div>
            )}

            <div
              className={`grid ${
                isAppMode ? 'grid-cols-2 gap-2.5' : 'grid-cols-1 md:grid-cols-4 gap-4'
              }`}
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                <select
                  value={hwClass}
                  onChange={(e) => setHwClass(e.target.value)}
                  className="w-full h-11 px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl"
                >
                  {availableClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                <select
                  value={hwSubject}
                  onChange={(e) => setHwSubject(e.target.value)}
                  className="w-full h-11 px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl"
                >
                  {state.subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Date
                </label>
                <input
                  type="date"
                  value={hwAssignedDate}
                  onChange={(e) => setHwAssignedDate(e.target.value)}
                  className="w-full h-11 px-2.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={hwDueDate}
                  onChange={(e) => setHwDueDate(e.target.value)}
                  className="w-full h-11 px-2.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl tabular-nums"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Homework Title
              </label>
              <input
                type="text"
                value={hwTitle}
                onChange={(e) => setHwTitle(e.target.value)}
                placeholder="e.g. NCERT Ch 9 Exercise 9.1 Q1–Q6"
                className="w-full h-11 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Instructions / Questions
              </label>
              <textarea
                rows={2}
                value={hwDescription}
                onChange={(e) => setHwDescription(e.target.value)}
                placeholder="Write clear instructions for students and parents..."
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hwRequireSig}
                  onChange={(e) => setHwRequireSig(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Require Digital Parent Signature</span>
              </label>
              <button
                type="submit"
                className={`${
                  isAppMode ? 'w-full min-h-[44px]' : ''
                } px-5 py-2 text-xs font-bold theme-btn-primary rounded-xl cursor-pointer`}
              >
                Publish Homework
              </button>
            </div>
          </form>
          )}

          {/* Calendar Date Picker & Day-Wise All-Subject Filter */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5">
            {isAppMode ? (
              <>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Day-Wise Homework Calendar
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pick a date to view all subject tasks &amp; signatures.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const baseStr =
                          effectiveTeacherHwDate === 'All'
                            ? formatLocalDate(new Date())
                            : effectiveTeacherHwDate;
                        const next = shiftLocalDate(new Date(`${baseStr}T12:00:00`), -1);
                        setHwFilterDate(next);
                        setHwDatePinnedByUser(true);
                        const parsed = new Date(`${next}T12:00:00`);
                        setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
                      }}
                      aria-label="Previous day"
                      className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <ChevronLeft className="w-4 h-4 text-slate-700" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!hwCalendarOpen && effectiveTeacherHwDate !== 'All') {
                          const parsed = new Date(`${effectiveTeacherHwDate}T12:00:00`);
                          if (!Number.isNaN(parsed.getTime())) {
                            setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
                          }
                        }
                        setHwCalendarOpen((prev) => !prev);
                      }}
                      aria-expanded={hwCalendarOpen}
                      className={`flex-1 min-w-0 h-10 inline-flex items-center justify-between gap-2 px-3 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer ${
                        hwCalendarOpen
                          ? 'theme-btn-primary border-transparent'
                          : 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <Calendar className="w-4 h-4 shrink-0" />
                        <span className="truncate">{activeHwDateLabel}</span>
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
                        const baseStr =
                          effectiveTeacherHwDate === 'All'
                            ? formatLocalDate(new Date())
                            : effectiveTeacherHwDate;
                        const next = shiftLocalDate(new Date(`${baseStr}T12:00:00`), 1);
                        setHwFilterDate(next);
                        setHwDatePinnedByUser(true);
                        const parsed = new Date(`${next}T12:00:00`);
                        setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
                      }}
                      aria-label="Next day"
                      className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <ChevronRight className="w-4 h-4 text-slate-700" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const now = new Date();
                        setHwFilterDate(formatLocalDate(now));
                        setHwDatePinnedByUser(true);
                        setHwCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                      }}
                      className="h-10 px-3 text-xs font-semibold theme-soft-surface border rounded-xl cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Today
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setHwFilterDate('All');
                        setHwDatePinnedByUser(true);
                        setHwCalendarOpen(false);
                      }}
                      className={`h-10 px-3 text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap shrink-0 ${
                        effectiveTeacherHwDate === 'All'
                          ? 'theme-btn-primary'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      All Dates
                    </button>

                    <select
                      value={hwFilterSubject}
                      onChange={(e) => setHwFilterSubject(e.target.value)}
                      aria-label="Filter homework by subject"
                      className="flex-1 min-w-0 h-10 px-2.5 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl"
                    >
                      <option value="All">All Subjects ({state.subjects.length})</option>
                      {state.subjects.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Day-Wise All-Subject Homework Calendar
                    </h3>
                    <p className="text-xs text-slate-500">
                      Click the calendar to pick a date and see every teacher&apos;s homework and parent
                      signatures.
                    </p>
                  </div>
                  <select
                    value={hwFilterSubject}
                    onChange={(e) => setHwFilterSubject(e.target.value)}
                    aria-label="Filter homework by subject"
                    className="min-h-[38px] px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl"
                  >
                    <option value="All">All Subjects ({state.subjects.length})</option>
                    {state.subjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const baseStr =
                        effectiveTeacherHwDate === 'All'
                          ? formatLocalDate(new Date())
                          : effectiveTeacherHwDate;
                      const next = shiftLocalDate(new Date(`${baseStr}T12:00:00`), -1);
                      setHwFilterDate(next);
                      setHwDatePinnedByUser(true);
                      const parsed = new Date(`${next}T12:00:00`);
                      setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
                    }}
                    aria-label="Previous day"
                    className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-700" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!hwCalendarOpen && effectiveTeacherHwDate !== 'All') {
                        const parsed = new Date(`${effectiveTeacherHwDate}T12:00:00`);
                        if (!Number.isNaN(parsed.getTime())) {
                          setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
                        }
                      }
                      setHwCalendarOpen((prev) => !prev);
                    }}
                    aria-expanded={hwCalendarOpen}
                    className={`min-h-[38px] inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                      hwCalendarOpen
                        ? 'theme-btn-primary border-transparent'
                        : 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span>{activeHwDateLabel}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                        hwCalendarOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const baseStr =
                        effectiveTeacherHwDate === 'All'
                          ? formatLocalDate(new Date())
                          : effectiveTeacherHwDate;
                      const next = shiftLocalDate(new Date(`${baseStr}T12:00:00`), 1);
                      setHwFilterDate(next);
                      setHwDatePinnedByUser(true);
                      const parsed = new Date(`${next}T12:00:00`);
                      setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
                    }}
                    aria-label="Next day"
                    className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-700" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      setHwFilterDate(formatLocalDate(now));
                      setHwDatePinnedByUser(true);
                      setHwCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                    }}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-semibold theme-soft-surface border rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    Today
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setHwFilterDate('All');
                      setHwDatePinnedByUser(true);
                      setHwCalendarOpen(false);
                    }}
                    className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap ${
                      effectiveTeacherHwDate === 'All'
                        ? 'theme-btn-primary'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All Dates
                  </button>
                </div>
              </>
            )}

            {hwCalendarOpen && (
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    <span>Homework Assigned</span>
                  </span>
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
                      return <div key={`thw-empty-${idx}`} className="h-10" />;
                    }
                    const itemsOnDate = teacherHomeworkDatesMap.get(cell.dateStr) ?? [];
                    const hasItems = itemsOnDate.length > 0;
                    const isSelected = effectiveTeacherHwDate === cell.dateStr;
                    const isToday = cell.dateStr === formatLocalDate(new Date());

                    return (
                      <button
                        key={cell.dateStr}
                        type="button"
                        onClick={() => {
                          setHwFilterDate(cell.dateStr!);
                          setHwDatePinnedByUser(true);
                          setHwCalendarOpen(false);
                        }}
                        aria-label={`${cell.dateStr}${hasItems ? `, ${itemsOnDate.length} homework items` : ''}`}
                        className={`relative mx-auto w-10 h-10 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                          isSelected
                            ? 'theme-btn-primary font-bold shadow-xs'
                            : hasItems
                              ? 'bg-blue-50 text-blue-900 font-bold hover:bg-blue-100'
                              : isToday
                                ? 'bg-slate-100 text-slate-900 font-bold ring-1 ring-slate-300'
                                : 'text-slate-700 hover:bg-slate-100 font-medium'
                        }`}
                      >
                        <span className="text-xs tabular-nums leading-none">{cell.dayNum}</span>
                        {hasItems && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full mt-1 ${
                              isSelected ? 'bg-white' : 'bg-blue-600'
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

          {/* Homework Submissions & Parent Signature Inspector */}
          {filteredTeacherHomeworks.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
              <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm text-slate-600">
                No homework posted for {activeHwDateLabel}
                {hwFilterSubject !== 'All' ? ` (${hwFilterSubject})` : ''}. Use the form above or
                pick another date from the calendar.
              </p>
              {nearestTeacherHwDate && nearestTeacherHwDate !== effectiveTeacherHwDate && (
                <button
                  type="button"
                  onClick={() => {
                    setHwFilterDate(nearestTeacherHwDate);
                    setHwDatePinnedByUser(true);
                    const parsed = new Date(`${nearestTeacherHwDate}T12:00:00`);
                    setHwCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold theme-btn-primary rounded-xl cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>View Homework on {nearestTeacherHwDate}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTeacherHomeworks.map((hw) => {
                const targetStudents = state.students.filter((s) => s.className === hw.className);
                const subs = state.homeworkSubmissions.filter((sub) => sub.homeworkId === hw.id);
                const completedCount = subs.filter((s) => s.completed).length;
                const signedCount = subs.filter((s) => s.parentSigned).length;
                const isExpanded = expandedHwId === hw.id;

                return (
                  <div
                    key={hw.id}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
                  >
                    <div className={`${isAppMode ? 'p-4 space-y-3' : 'p-5 space-y-2'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold theme-text-accent tabular-nums leading-snug">
                            {hw.assignedDate} ({hw.day}) · {hw.className} · {hw.subject}
                          </p>
                          <h3 className="text-sm font-bold text-slate-900 mt-1">{hw.title}</h3>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{hw.description}</p>
                          <p className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
                            Given by {hw.teacherName} · Due {hw.dueDate}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteHomework(hw.id)}
                          className="w-9 h-9 flex items-center justify-center text-red-600 hover:bg-red-50 rounded-xl cursor-pointer shrink-0"
                          aria-label="Delete homework"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div
                        className={`pt-2.5 border-t border-slate-100 ${
                          isAppMode
                            ? 'flex flex-col items-stretch gap-2.5'
                            : 'flex flex-wrap items-center justify-between gap-2'
                        }`}
                      >
                        <p className="text-xs text-slate-600 tabular-nums">
                          <span className="font-semibold text-emerald-700">
                            {completedCount}/{targetStudents.length} Completed
                          </span>{' '}
                          ·{' '}
                          <span className="font-semibold text-blue-700">
                            {signedCount} Parent Signed
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setExpandedHwId(isExpanded ? null : hw.id)}
                          className={`${
                            isAppMode ? 'w-full min-h-[44px] justify-center' : 'px-3 py-1.5'
                          } inline-flex items-center gap-1.5 text-xs font-semibold theme-soft-surface rounded-xl cursor-pointer`}
                        >
                          <PenTool className="w-3.5 h-3.5" />
                          <span>{isExpanded ? 'Hide Signatures' : 'View Student Signatures'}</span>
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="bg-slate-50 border-t border-slate-200 divide-y divide-slate-200">
                        {targetStudents.map((stu) => {
                          const sub = subs.find((s) => s.studentId === stu.id);
                          return (
                            <div
                              key={stu.id}
                              className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                            >
                              <div>
                                <p className="font-bold text-slate-900">
                                  #{stu.rollNumber} {stu.name}
                                </p>
                                <p className="text-slate-500">
                                  {sub?.completed
                                    ? `Completed on ${sub.completedAt}`
                                    : 'Not marked completed yet'}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                {sub?.parentSigned && sub.parentSignatureDataUrl ? (
                                  <div className="flex items-center gap-2 bg-white border border-emerald-200 rounded-lg px-2.5 py-1.5">
                                    <img
                                      src={sub.parentSignatureDataUrl}
                                      alt={`Signature by ${sub.parentSignedBy}`}
                                      className="h-8 w-20 object-contain"
                                    />
                                    <div className="text-[11px]">
                                      <p className="font-bold text-emerald-700">
                                        Signed by {sub.parentSignedBy}
                                      </p>
                                      <p className="text-slate-500 tabular-nums">
                                        {sub.parentSignedAt}
                                      </p>
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-amber-700 font-semibold">
                                    Awaiting Parent Signature
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'lessons' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-6'}>
          {isAppMode && (
            <button
              type="button"
              onClick={() => setShowMobileLessonForm((prev) => !prev)}
              className="w-full min-h-[44px] px-4 py-2.5 text-xs font-bold theme-btn-primary rounded-2xl flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              {showMobileLessonForm ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  <span>Hide Video & PDF Upload Form</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Upload New Video Lesson & PDF</span>
                </>
              )}
            </button>
          )}

          {(!isAppMode || showMobileLessonForm) && (
            <form
              onSubmit={handlePublishLesson}
              className={`bg-white border border-slate-200 rounded-2xl ${
                isAppMode ? 'p-4 space-y-3.5' : 'p-6 space-y-5'
              }`}
            >
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Upload Recorded Video Lesson & PDF Notes
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Content uploaded for a class is immediately visible to students and Super Admin.
                </p>
              </div>

            {uploadMsg && (
              <div className="px-4 py-2.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl">
                {uploadMsg}
              </div>
            )}

            <div
              className={`grid ${
                isAppMode ? 'grid-cols-2 gap-2.5' : 'grid-cols-1 md:grid-cols-3 gap-4'
              }`}
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Class
                </label>
                <select
                  value={lessonClass}
                  onChange={(e) => setLessonClass(e.target.value)}
                  className="w-full h-11 px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl"
                >
                  {availableClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                <select
                  value={lessonSubject}
                  onChange={(e) => setLessonSubject(e.target.value)}
                  className="w-full h-11 px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl"
                >
                  {availableSubjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div className={isAppMode ? 'col-span-2' : ''}>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unit Number
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={unitNumber}
                  onChange={(e) => setUnitNumber(Number(e.target.value))}
                  className="w-full h-11 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl tabular-nums"
                  required
                />
              </div>
            </div>

            <div
              className={`grid ${
                isAppMode ? 'grid-cols-1 gap-3' : 'grid-cols-1 md:grid-cols-2 gap-4'
              }`}
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unit Title
                </label>
                <input
                  type="text"
                  value={unitTitle}
                  onChange={(e) => setUnitTitle(e.target.value)}
                  placeholder="e.g. Quadratic Equations"
                  className="w-full h-11 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Topic Title
                </label>
                <input
                  type="text"
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder="e.g. Completing the Square Method"
                  className="w-full h-11 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                  required
                />
              </div>
            </div>

            <div
              className={`grid ${
                isAppMode ? 'grid-cols-1 gap-3' : 'grid-cols-1 md:grid-cols-3 gap-4'
              }`}
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Video Source
                </label>
                <select
                  value={videoType}
                  onChange={(e) =>
                    setVideoType(e.target.value as 'interactive' | 'youtube' | 'mp4')
                  }
                  className="w-full h-11 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                >
                  <option value="interactive">Interactive Slide Lesson</option>
                  <option value="youtube">YouTube Video Link</option>
                  <option value="mp4">MP4 / Local Video Upload</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Video URL (or upload file)
                </label>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-11 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Or Choose Video File
                </label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileChange}
                  className="w-full text-xs text-slate-600 file:mr-2 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700"
                />
              </div>
            </div>

            <div
              className={`grid ${
                isAppMode ? 'grid-cols-1 gap-3' : 'grid-cols-1 md:grid-cols-2 gap-4'
              }`}
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Lesson Summary &amp; Duration
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="15:00"
                    className="w-24 h-10 px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl tabular-nums shrink-0"
                  />
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Brief overview of this topic..."
                    className="flex-1 min-w-0 h-10 px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
                <textarea
                  rows={3}
                  value={keyPointsText}
                  onChange={(e) => setKeyPointsText(e.target.value)}
                  placeholder="Enter key learning points (one per line)..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Study Notes / PDF Upload
                </label>
                <div
                  className={`flex ${
                    isAppMode ? 'flex-col items-stretch' : 'items-center'
                  } gap-2 mb-2`}
                >
                  <input
                    type="text"
                    value={pdfTitle}
                    onChange={(e) => setPdfTitle(e.target.value)}
                    placeholder="Unit_Notes.pdf"
                    className="flex-1 min-w-0 h-10 px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                  />
                  <input
                    type="file"
                    accept=".pdf,.txt"
                    onChange={handlePdfFileChange}
                    className={`${
                      isAppMode ? 'w-full' : 'w-44'
                    } text-xs text-slate-600 file:mr-2 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700`}
                  />
                </div>
                <textarea
                  rows={3}
                  value={pdfContent}
                  onChange={(e) => setPdfContent(e.target.value)}
                  placeholder="Write detailed study notes, formulas, or homework questions..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className={`${
                  isAppMode ? 'w-full min-h-[44px]' : ''
                } px-5 py-2.5 text-xs font-bold theme-btn-primary rounded-xl cursor-pointer`}
              >
                Publish Video &amp; Notes to Class
              </button>
            </div>
          </form>
          )}

          {/* Uploaded Lessons List */}
          <div
            className={`bg-white border border-slate-200 rounded-2xl ${
              isAppMode ? 'p-4' : 'p-6'
            } space-y-3.5`}
          >
            <h3 className="text-base font-bold text-slate-900">Published Class Lessons &amp; Notes</h3>
            <div className="divide-y divide-slate-100">
              {myLessons.map((les) => (
                <div
                  key={les.id}
                  className={
                    isAppMode
                      ? 'py-3.5 space-y-2.5'
                      : 'py-3.5 flex items-center justify-between gap-3'
                  }
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold theme-text-accent">
                      {les.className} · {les.subject} · Unit {les.unitNumber}: {les.unitTitle}
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 line-clamp-2">{les.topicTitle}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{les.pdfTitle}</span>
                    </p>
                  </div>
                  <div className={`flex items-center gap-2 ${isAppMode ? '' : 'shrink-0'}`}>
                    <button
                      type="button"
                      onClick={() => setPreviewLesson(les)}
                      className={`${
                        isAppMode ? 'flex-1 min-h-[42px] justify-center' : 'px-3 py-1.5'
                      } flex items-center gap-1.5 text-xs font-semibold theme-soft-surface rounded-xl cursor-pointer`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLesson(les.id)}
                      aria-label="Delete lesson"
                      className={`${
                        isAppMode ? 'w-11 h-11 flex items-center justify-center border border-red-200' : 'p-1.5'
                      } text-red-600 hover:bg-red-50 rounded-xl cursor-pointer shrink-0`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'schedules' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-6'}>
          {isAppMode && (
            <div className="bg-white border border-slate-200 rounded-2xl p-1.5 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setMobileScheduleTab('timetable')}
                className={`min-h-[42px] text-xs font-bold rounded-xl cursor-pointer transition-colors ${
                  mobileScheduleTab === 'timetable'
                    ? 'theme-btn-primary shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Timetable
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
                Exams
              </button>
              <button
                type="button"
                onClick={() => setMobileScheduleTab('competitions')}
                className={`min-h-[42px] text-xs font-bold rounded-xl cursor-pointer transition-colors ${
                  mobileScheduleTab === 'competitions'
                    ? 'theme-btn-primary shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Contests
              </button>
            </div>
          )}

          <div
            className={`grid ${
              isAppMode ? 'grid-cols-1 gap-4' : 'grid-cols-1 lg:grid-cols-2 gap-6'
            }`}
          >
            {/* Day-wise Timetable */}
            {(!isAppMode || mobileScheduleTab === 'timetable') && (
              <div
                className={`bg-white border border-slate-200 rounded-2xl ${
                  isAppMode ? 'p-4 space-y-3.5' : 'p-6 space-y-4'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <h2 className="text-base font-bold text-slate-900">
                    Day-Wise Teaching Timetable
                  </h2>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 w-full">
                    {WEEKDAYS.map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedDay(day)}
                        className={`${isAppMode ? 'min-h-[38px] px-3' : 'min-h-[34px] px-2.5'} py-1 text-xs font-semibold rounded-xl whitespace-nowrap cursor-pointer shrink-0 ${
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

                {dayTimetable.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">
                    No periods scheduled for {selectedDay}.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {dayTimetable.map((slot) => (
                      <div key={slot.id} className="py-3.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-mono text-slate-500 tabular-nums">
                            P{slot.period} · {slot.timeRange} · {slot.room}
                          </p>
                          <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                            {slot.className} — {slot.subject}
                          </p>
                          {isAppMode && (
                            <p className="text-xs font-semibold theme-text-accent mt-0.5">
                              {slot.teacherName}
                            </p>
                          )}
                        </div>
                        {!isAppMode && (
                          <span className="text-xs font-semibold theme-text-accent shrink-0">
                            {slot.teacherName}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Exam-List-First Exam Schedule */}
            {(!isAppMode || mobileScheduleTab === 'exams') && (
              <div
                className={`bg-white border border-slate-200 rounded-2xl ${
                  isAppMode ? 'p-4 space-y-3.5' : 'p-6 space-y-4'
                }`}
              >
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Exam Timetable
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Choose an examination published by Super Admin to see subject dates.
                  </p>
                </div>

                {examNamesList.length === 0 ? (
                  <p className="text-sm text-slate-500">No upcoming exam schedules published.</p>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {examNamesList.map((exName) => (
                        <button
                          key={exName}
                          type="button"
                          onClick={() => setSelectedExamName(exName)}
                          className={`${isAppMode ? 'min-h-[38px]' : 'min-h-[36px]'} px-3 py-1.5 text-xs font-semibold rounded-xl cursor-pointer ${
                            activeExamName === exName
                              ? 'theme-btn-primary'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {exName}
                        </button>
                      ))}
                    </div>

                    <div className="divide-y divide-slate-100">
                      {activeExamPapers.map((ex) => (
                        <div key={ex.id} className="py-3.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold theme-text-accent">
                              {ex.className} · {ex.room}
                            </p>
                            <p className="text-sm font-bold text-slate-900 mt-0.5">{ex.subject}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{ex.syllabusUnits}</p>
                          </div>
                          <div className="text-right tabular-nums shrink-0">
                            <p className="text-xs font-bold text-slate-900">{ex.date}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{ex.timeRange}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* School Competitions & Events */}
          {(!isAppMode || mobileScheduleTab === 'competitions') && (
            <div
              className={`bg-white border border-slate-200 rounded-2xl ${
                isAppMode ? 'p-4 space-y-3' : 'p-6 space-y-3'
              }`}
            >
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-600" />
                <h2 className="text-base font-bold text-slate-900">
                  School Competitions &amp; Events
                </h2>
              </div>
              <div className="divide-y divide-slate-100">
                {state.activities.map((act) => {
                  const regCount = state.activityRegistrations.filter(
                    (r) => r.activityId === act.id
                  ).length;
                  return (
                    <div
                      key={act.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-teal-700">
                          {act.category} · Event: {act.date} · Last Date: {act.registrationDeadline}
                        </p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">{act.title}</p>
                        <p className="text-slate-500 mt-1">
                          Contact: {act.contactStaffName} ({act.contactStaffPhone}) · {act.venue}
                        </p>
                      </div>
                      <span className="font-bold theme-text-accent tabular-nums shrink-0">
                        {regCount} Registered
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className={isAppMode ? 'space-y-4' : 'space-y-6'}>
          {/* Digital CBSE Faculty ID Card */}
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
                  {teacherInitials}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-white/85 truncate">
                    {state.schoolInfo.affiliationBoard}
                  </p>
                  <h2 className="text-lg font-bold text-white mt-0.5 truncate">{teacher.name}</h2>
                  <p className="text-xs text-white/90 mt-0.5 truncate">
                    {teacher.department} · {teacher.qualification}
                  </p>
                </div>
              </div>
              <div
                className={`${
                  isAppMode ? 'text-left' : 'text-left sm:text-right'
                } text-white/90 text-xs`}
              >
                <p className="font-semibold text-white">
                  Faculty ID:{' '}
                  <span className="font-mono tabular-nums">{teacher.employeeCode}</span> · AY{' '}
                  <span className="tabular-nums">{state.schoolInfo.academicYear}</span>
                </p>
              </div>
            </div>

            {isAppMode ? (
              <div className="divide-y divide-slate-100">
                <div className="px-4 py-3.5">
                  <p className="text-[11px] font-medium text-slate-500">Faculty Email</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{teacher.email}</span>
                  </p>
                </div>
                <div className="px-4 py-3.5">
                  <p className="text-[11px] font-medium text-slate-500">Phone Number</p>
                  <p className="text-sm font-semibold text-slate-900 tabular-nums mt-1 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{teacher.phone}</span>
                  </p>
                </div>
                <div className="px-4 py-3.5">
                  <p className="text-[11px] font-medium text-slate-500">Qualification</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{teacher.qualification}</span>
                  </p>
                </div>
                <div className="px-4 py-3.5">
                  <p className="text-[11px] font-medium text-slate-500">Assigned Classes</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {teacher.assignedClasses.join(', ') || 'Pending Super Admin Assignment'}
                  </p>
                </div>
                <div className="px-4 py-3.5">
                  <p className="text-[11px] font-medium text-slate-500">Subjects Handled</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{teacher.subjects.join(', ') || 'Pending Super Admin Assignment'}</span>
                  </p>
                </div>
                <div className="px-4 py-3.5">
                  <p className="text-[11px] font-medium text-slate-500">Teaching Reach</p>
                  <p className="text-sm font-semibold text-slate-900 tabular-nums mt-1">
                    {myStudents.length} Students · {myLessons.length} Video Lessons
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 p-6">
                <div>
                  <p className="text-xs font-medium text-slate-500">Faculty Email</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{teacher.email}</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Phone Number</p>
                  <p className="text-sm font-semibold text-slate-900 tabular-nums mt-1 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{teacher.phone}</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Qualification</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{teacher.qualification}</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Assigned Classes</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {teacher.assignedClasses.join(', ') || 'Pending Super Admin Assignment'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Subjects Handled</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{teacher.subjects.join(', ') || 'Pending Super Admin Assignment'}</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Teaching Reach</p>
                  <p className="text-sm font-semibold text-slate-900 tabular-nums mt-1">
                    {myStudents.length} Students · {myLessons.length} Video Lessons
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Faculty Attendance History */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div
              className={`${
                isAppMode ? 'px-4 py-3.5' : 'px-6 py-4'
              } border-b border-slate-200 flex items-center justify-between gap-3`}
            >
              <div>
                <h3 className="text-base font-bold text-slate-900">My Faculty Attendance</h3>
                <p className="text-xs text-slate-500">Verified by School Administration.</p>
              </div>
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                {myAttendanceHistory.length} Record(s)
              </span>
            </div>

            {myAttendanceHistory.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No faculty attendance entries logged yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myAttendanceHistory.map((rec) => (
                  <div
                    key={rec.id}
                    className={`${
                      isAppMode ? 'px-4 py-3.5' : 'px-6 py-3.5'
                    } flex items-center justify-between gap-4`}
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold tabular-nums text-slate-800">
                        {rec.date}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {rec.note || `Verified by ${rec.markedByAdmin}`}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${
                        rec.status === 'Present'
                          ? 'text-emerald-700'
                          : rec.status === 'Leave'
                            ? 'text-amber-700'
                            : 'text-red-700'
                      }`}
                    >
                      {rec.status === 'Present' && <CheckCircle2 className="w-4 h-4" />}
                      {rec.status === 'Leave' && <Clock className="w-4 h-4" />}
                      {rec.status === 'Absent' && <XCircle className="w-4 h-4" />}
                      <span>{rec.status}</span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* App Preferences & Account Controls */}
          <div
            className={`bg-white border border-slate-200 rounded-2xl ${
              isAppMode ? 'p-4 space-y-4' : 'p-6 space-y-5'
            }`}
          >
            <h3 className="text-base font-bold text-slate-900">App Theme &amp; Preferences</h3>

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
                    className={`${isAppMode ? 'w-full min-h-[44px] justify-center' : 'min-h-[40px]'} inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer`}
                  >
                    {isAppMode ? (
                      <>
                        <Laptop className="w-4 h-4" />
                        <span>{t('webView')}</span>
                      </>
                    ) : (
                      <>
                        <Smartphone className="w-4 h-4" />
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
                className={`${isAppMode ? 'min-h-[44px]' : 'min-h-[40px]'} inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl cursor-pointer`}
              >
                <LogOut className="w-4 h-4" />
                <span>{t('signOut')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {previewLesson && (
        <LessonPlayerModal lesson={previewLesson} onClose={() => setPreviewLesson(null)} />
      )}
    </AppShell>
  );
}
