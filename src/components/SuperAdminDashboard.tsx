import React, { useMemo, useState } from 'react';
import {
  Award,
  BellRing,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Info,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Trash2,
  Trophy,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import {
  ActivityCategory,
  Student,
  Teacher,
  TeacherAttendanceStatus,
  Weekday,
} from '../types/school';
import { AppShell, NavItem } from './AppShell';

const WEEKDAYS: Weekday[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const CATEGORIES: ActivityCategory[] = [
  'Extracurricular',
  'Internal Competition',
  'External Competition',
  'Mentor Program',
];

export function SuperAdminDashboard() {
  const {
    state,
    t,
    updateSchoolInfo,
    updateStudent,
    deleteStudent,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    markTeacherAttendance,
    sendAttendanceReminder,
    verifyMark,
    deleteMark,
    addTimetableSlot,
    deleteTimetableSlot,
    addExamSchedule,
    deleteExamSchedule,
    addActivity,
    deleteActivity,
    deleteLesson,
  } = useSchool();

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [statusBanner, setStatusBanner] = useState<string>('');

  // School info form
  const [schoolForm, setSchoolForm] = useState(state.schoolInfo);

  // Student directory filter, edit, & attendance reminders
  const [studentFilterClass, setStudentFilterClass] = useState<string>('All');
  const [studentSearch, setStudentSearch] = useState<string>('');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [reminderModalStudent, setReminderModalStudent] = useState<Student | null>(null);
  const [reminderMessage, setReminderMessage] = useState<string>(
    'Regular attendance notice: Please ensure timely arrival and notify the class teacher for planned leave.'
  );

  // Teacher assignment & attendance
  const [teacherAttDate, setTeacherAttDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [assignTeacherId, setAssignTeacherId] = useState<string>(state.teachers[0]?.id || 'new');
  const [assignForm, setAssignForm] = useState({
    name: state.teachers[0]?.name || '',
    email: state.teachers[0]?.email || '',
    department: state.teachers[0]?.department || '',
    qualification: state.teachers[0]?.qualification || 'M.Sc., B.Ed.',
    phone: state.teachers[0]?.phone || '+91 94440 00000',
    assignedClasses: state.teachers[0]?.assignedClasses || ['Grade 10-A'],
    subjects: state.teachers[0]?.subjects || ['Mathematics'],
  });

  // Marks filter
  const [markClassFilter, setMarkClassFilter] = useState<string>('All');
  const [markExamFilter, setMarkExamFilter] = useState<string>('All');

  // Timetable form & filter
  const [ttFilterClass, setTtFilterClass] = useState<string>('All');
  const [ttFilterDay, setTtFilterDay] = useState<string>('All');
  const [ttForm, setTtForm] = useState({
    className: state.classes[0] || 'Grade 10-A',
    day: 'Monday' as Weekday,
    period: 1,
    timeRange: '08:45 AM - 09:30 AM',
    subject: state.subjects[0] || 'Mathematics',
    teacherName: state.teachers[0]?.name || '',
    room: 'Room 201',
  });

  // Exam form & exam-list-first filter
  const [selectedAdminExam, setSelectedAdminExam] = useState<string>('All');
  const [exForm, setExForm] = useState({
    className: state.classes[0] || 'Grade 10-A',
    examName: 'Monthly Assessment (December)',
    subject: state.subjects[0] || 'Mathematics',
    date: '2026-12-28',
    timeRange: '09:30 AM - 12:30 PM',
    room: 'CBSE Exam Hall A',
    syllabusUnits: '',
  });

  // Competition / Activity form
  const [actForm, setActForm] = useState({
    title: '',
    category: 'Internal Competition' as ActivityCategory,
    date: '2027-01-18',
    registrationDeadline: '2027-01-10',
    deadlineOrTime: '10:00 AM',
    targetClasses: [...state.classes],
    venue: '',
    organizer: '',
    contactStaffName: state.teachers[0]?.name || 'School Coordinator',
    contactStaffPhone: state.teachers[0]?.phone || '+91 94440 12000',
    description: '',
  });

  const notify = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 3500);
  };

  const today = new Date().toISOString().split('T')[0];

  const kpis = useMemo(() => {
    const todayStuAtt = state.studentAttendance.filter((a) => a.date === today);
    const stuPresent = todayStuAtt.filter((a) => a.status === 'Present').length;
    const stuPct =
      todayStuAtt.length > 0 ? Math.round((stuPresent / todayStuAtt.length) * 100) : 100;

    const todayTchAtt = state.teacherAttendance.filter((a) => a.date === today);
    const tchPresent = todayTchAtt.filter((a) => a.status === 'Present').length;

    const uniqueParentAccounts = new Set(
      state.students.map((s) => s.parentEmail.toLowerCase())
    ).size;

    const pendingMarks = state.marks.filter((m) => !m.verifiedByAdmin).length;

    return {
      totalStudents: state.students.length,
      totalParents: uniqueParentAccounts,
      totalTeachers: state.teachers.length,
      totalLessons: state.lessons.length,
      stuPct,
      tchPresent,
      pendingMarks,
    };
  }, [state, today]);

  const studentAttendanceSummary = useMemo(() => {
    const map = new Map<string, { present: number; absent: number; total: number; pct: number }>();
    state.students.forEach((stu) => {
      const recs = state.studentAttendance.filter((a) => a.studentId === stu.id);
      const present = recs.filter((a) => a.status === 'Present' || a.status === 'Late').length;
      const absent = recs.filter((a) => a.status === 'Absent').length;
      const total = recs.length;
      const pct = total > 0 ? Math.round((present / total) * 100) : 100;
      map.set(stu.id, { present, absent, total, pct });
    });
    return map;
  }, [state.students, state.studentAttendance]);

  const filteredStudents = useMemo(() => {
    return state.students.filter((s) => {
      const matchesClass = studentFilterClass === 'All' || s.className === studentFilterClass;
      const q = studentSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.parentEmail.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q);
      return matchesClass && matchesSearch;
    });
  }, [state.students, studentFilterClass, studentSearch]);

  const distinctExamNames = useMemo(
    () => Array.from(new Set(state.marks.map((m) => m.examName))),
    [state.marks]
  );

  const filteredMarks = useMemo(() => {
    return state.marks.filter((m) => {
      const byClass = markClassFilter === 'All' || m.className === markClassFilter;
      const byExam = markExamFilter === 'All' || m.examName === markExamFilter;
      return byClass && byExam;
    });
  }, [state.marks, markClassFilter, markExamFilter]);

  const filteredTimetable = useMemo(() => {
    return state.timetable
      .filter((slot) => {
        const byClass = ttFilterClass === 'All' || slot.className === ttFilterClass;
        const byDay = ttFilterDay === 'All' || slot.day === ttFilterDay;
        return byClass && byDay;
      })
      .sort((a, b) => a.period - b.period);
  }, [state.timetable, ttFilterClass, ttFilterDay]);

  const examScheduleGroups = useMemo(
    () => Array.from(new Set(state.examSchedules.map((e) => e.examName))),
    [state.examSchedules]
  );

  const filteredExamSchedules = useMemo(() => {
    const list =
      selectedAdminExam === 'All'
        ? state.examSchedules
        : state.examSchedules.filter((e) => e.examName === selectedAdminExam);
    return [...list].sort((a, b) => a.date.localeCompare(b.date));
  }, [state.examSchedules, selectedAdminExam]);

  const getTeacherAttStatus = (teacherId: string): TeacherAttendanceStatus | null => {
    const rec = state.teacherAttendance.find(
      (a) => a.teacherId === teacherId && a.date === teacherAttDate
    );
    return rec ? rec.status : null;
  };

  const selectTeacherForAssignment = (idOrNew: string) => {
    setAssignTeacherId(idOrNew);
    if (idOrNew === 'new') {
      setAssignForm({
        name: '',
        email: '',
        department: '',
        qualification: 'M.Sc., B.Ed.',
        phone: '+91 94440 00000',
        assignedClasses: [],
        subjects: [],
      });
      return;
    }
    const found = state.teachers.find((item) => item.id === idOrNew);
    if (found) {
      setAssignForm({
        name: found.name,
        email: found.email,
        department: found.department,
        qualification: found.qualification,
        phone: found.phone,
        assignedClasses: [...found.assignedClasses],
        subjects: [...found.subjects],
      });
    }
  };

  const handleSaveTeacherAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignForm.name.trim() || !assignForm.email.trim()) return;

    const existing =
      (assignTeacherId !== 'new' && state.teachers.find((item) => item.id === assignTeacherId)) ||
      state.teachers.find(
        (item) => item.email.toLowerCase() === assignForm.email.trim().toLowerCase()
      );

    if (existing) {
      updateTeacher({
        ...existing,
        name: assignForm.name.trim(),
        email: assignForm.email.trim(),
        department: assignForm.department.trim() || existing.department,
        qualification: assignForm.qualification.trim() || existing.qualification,
        phone: assignForm.phone.trim() || existing.phone,
        assignedClasses: assignForm.assignedClasses,
        subjects: assignForm.subjects,
      });
      notify(`Updated classes & subjects assigned to ${assignForm.name.trim()}.`);
    } else {
      addTeacher({
        name: assignForm.name.trim(),
        email: assignForm.email.trim(),
        password: 'teacher123',
        employeeCode: `CBSE-T0${state.teachers.length + 1}`,
        department: assignForm.department.trim() || 'General Studies',
        assignedClasses: assignForm.assignedClasses,
        subjects: assignForm.subjects,
        phone: assignForm.phone.trim() || '+91 94440 00000',
        qualification: assignForm.qualification.trim() || 'M.Sc., B.Ed.',
      });
      notify(`Added ${assignForm.name.trim()} and assigned classes & subjects.`);
    }
  };

  const toggleClassInAssign = (cls: string) => {
    setAssignForm((prev) => ({
      ...prev,
      assignedClasses: prev.assignedClasses.includes(cls)
        ? prev.assignedClasses.filter((c) => c !== cls)
        : [...prev.assignedClasses, cls],
    }));
  };

  const toggleSubjectInAssign = (sub: string) => {
    setAssignForm((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(sub)
        ? prev.subjects.filter((s) => s !== sub)
        : [...prev.subjects, sub],
    }));
  };

  const navItems: NavItem[] = [
    { id: 'overview', label: t('overview'), icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'students', label: t('studentsParents'), icon: <Users className="w-4 h-4" /> },
    { id: 'teachers', label: t('teachers'), icon: <UserCheck className="w-4 h-4" /> },
    { id: 'marks', label: t('marks'), icon: <Award className="w-4 h-4" /> },
    { id: 'schedules', label: t('timetable'), icon: <Calendar className="w-4 h-4" /> },
    { id: 'activities', label: t('activities'), icon: <Trophy className="w-4 h-4" /> },
    { id: 'school', label: t('schoolSettings'), icon: <Building2 className="w-4 h-4" /> },
  ];

  return (
    <AppShell
      title={state.schoolInfo.name}
      subtitle={`Academic Year ${state.schoolInfo.academicYear}`}
      roleLabel="Super Admin Console"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      allowAppModeToggle={false}
    >
      {statusBanner && (
        <div className="px-4 py-3 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl">
          {statusBanner}
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="theme-gradient-bg rounded-2xl p-5 sm:p-6 text-white shadow-sm ring-1 ring-inset ring-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-medium text-white/80 truncate">
                {state.schoolInfo.affiliationBoard}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight font-display">
                {state.schoolInfo.name}
              </h2>
              <p className="text-xs text-white/90 truncate">
                Principal: {state.schoolInfo.principalName} · Academic Year{' '}
                {state.schoolInfo.academicYear}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('students')}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-white text-slate-900 rounded-xl shadow-xs hover:bg-slate-100 cursor-pointer whitespace-nowrap transition-colors"
              >
                Registered Students & Parents
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('teachers')}
                className="min-h-[40px] px-3.5 py-2 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl cursor-pointer whitespace-nowrap transition-colors"
              >
                Assign Classes to Teachers
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">Students & Parents</p>
                <span className="w-8 h-8 rounded-xl theme-soft-surface flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.totalStudents}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {kpis.totalParents} Parent / Guardian logins
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">{t('totalTeachers')}</p>
                <span className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.totalTeachers}
                </p>
                <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                  {kpis.tchPresent} present today
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">Attendance Today</p>
                <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold text-emerald-700 tabular-nums">
                  {kpis.stuPct}%
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {kpis.pendingMarks} mark(s) pending review
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">Teacher Videos & Notes</p>
                <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <Video className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.totalLessons}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">Uploaded across classes</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Class Strength & Student Attendance Alerts
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('students')}
                  className="text-xs font-semibold theme-text-accent hover:underline cursor-pointer"
                >
                  Send Reminders →
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {state.classes.map((cls) => {
                  const classStus = state.students.filter((s) => s.className === cls);
                  const count = classStus.length;
                  const absentToday = state.studentAttendance.filter(
                    (a) => a.className === cls && a.date === today && a.status === 'Absent'
                  ).length;
                  const lessonCount = state.lessons.filter((l) => l.className === cls).length;
                  return (
                    <div key={cls} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{cls}</p>
                        <p className="text-xs text-slate-500">
                          {lessonCount} videos & notes ·{' '}
                          {absentToday > 0 ? (
                            <span className="text-red-600 font-semibold">
                              {absentToday} absent today
                            </span>
                          ) : (
                            'All marked students present today'
                          )}
                        </p>
                      </div>
                      <span className="text-sm font-bold tabular-nums theme-text-accent">
                        {count} Students
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Teacher Uploaded Videos & PDF Notes ({state.lessons.length})
                </h2>
                <BookOpen className="w-4 h-4 text-teal-700" />
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {state.lessons.map((les) => (
                  <div key={les.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold theme-text-accent">
                        {les.className} · {les.subject} · Unit {les.unitNumber}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {les.topicTitle}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        Uploaded by {les.teacherName} · PDF: {les.pdfTitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        deleteLesson(les.id);
                        notify('Removed lesson from library.');
                      }}
                      aria-label="Delete lesson"
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-blue-950">
                Self-Service Student & Parent Registration
              </p>
              <p className="text-xs text-blue-800 mt-0.5 leading-relaxed">
                Students register directly from the Student / Parent App Sign-Up screen with their
                Class, Roll Number, Parent / Guardian details, Email, Phone, and Residential
                Address. Use this console to inspect registrations, edit contact details or address,
                remove records, and send attendance reminders.
              </p>
            </div>
          </div>

          {editingStudent && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateStudent(editingStudent);
                setEditingStudent(null);
                notify(`Updated student & parent details for ${editingStudent.name}.`);
              }}
              className="bg-white border-2 border-blue-300 rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Edit Registered Student & Parent Details
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Student Name
                  </label>
                  <input
                    type="text"
                    value={editingStudent.name}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, name: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                  <select
                    value={editingStudent.className}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, className: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    {state.classes.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    value={editingStudent.rollNumber}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, rollNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Parent / Guardian
                  </label>
                  <select
                    value={editingStudent.guardianType}
                    onChange={(e) =>
                      setEditingStudent({
                        ...editingStudent,
                        guardianType: e.target.value as 'Parent' | 'Guardian',
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="Parent">Parent</option>
                    <option value="Guardian">Guardian</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Parent / Guardian Name
                  </label>
                  <input
                    type="text"
                    value={editingStudent.parentName}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, parentName: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Login Email
                  </label>
                  <input
                    type="email"
                    value={editingStudent.parentEmail}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, parentEmail: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={editingStudent.parentPhone}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, parentPhone: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Residential Address
                  </label>
                  <input
                    type="text"
                    value={editingStudent.address}
                    onChange={(e) =>
                      setEditingStudent({ ...editingStudent, address: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold theme-btn-primary rounded-lg cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}

          {reminderModalStudent && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reminderMessage.trim()) return;
                sendAttendanceReminder(
                  reminderModalStudent.id,
                  reminderModalStudent.className,
                  reminderMessage.trim(),
                  'Super Admin'
                );
                notify(
                  `Attendance reminder sent to ${reminderModalStudent.name} & ${reminderModalStudent.parentName}.`
                );
                setReminderModalStudent(null);
              }}
              className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-amber-950 flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-amber-700" />
                  <span>
                    Send Attendance Reminder to {reminderModalStudent.name} (
                    {reminderModalStudent.className})
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setReminderModalStudent(null)}
                  className="text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
                >
                  Close
                </button>
              </div>
              <textarea
                rows={2}
                value={reminderMessage}
                onChange={(e) => setReminderMessage(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-amber-300 rounded-lg"
                required
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg cursor-pointer"
                >
                  Send Reminder to Student & Parent Portal
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Registered Students & Parents Directory ({filteredStudents.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Shows registered account credentials, residential address, and attendance rate.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search name, roll, email, address..."
                  className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                />
                <select
                  value={studentFilterClass}
                  onChange={(e) => setStudentFilterClass(e.target.value)}
                  className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg"
                >
                  <option value="All">All Classes</option>
                  {state.classes.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3">Class & Roll</th>
                    <th className="px-5 py-3">Student & Address</th>
                    <th className="px-5 py-3">Parent / Guardian Login</th>
                    <th className="px-5 py-3">Attendance</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((stu) => {
                    const att = studentAttendanceSummary.get(stu.id) ?? {
                      present: 0,
                      absent: 0,
                      total: 0,
                      pct: 100,
                    };
                    return (
                      <tr key={stu.id} className="hover:bg-slate-50/60 align-top">
                        <td className="px-5 py-3.5 text-xs font-semibold tabular-nums theme-text-accent whitespace-nowrap">
                          {stu.className} · #{stu.rollNumber}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">{stu.name}</p>
                          <p className="text-xs text-slate-500 flex items-start gap-1 mt-0.5 max-w-xs">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>{stu.address}</span>
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          <p className="font-semibold text-slate-800">
                            {stu.guardianType}: {stu.parentName}
                          </p>
                          <p className="mt-0.5">{stu.parentEmail}</p>
                          <p className="text-slate-500 tabular-nums">{stu.parentPhone}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs">
                          <span
                            className={`font-bold tabular-nums ${
                              att.pct < 75 ? 'text-red-700' : 'text-emerald-700'
                            }`}
                          >
                            {att.pct}%
                          </span>
                          <p className="text-slate-500 tabular-nums">
                            {att.absent} absent ({att.total} days)
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1">
                          <button
                            type="button"
                            onClick={() => {
                              setReminderModalStudent(stu);
                              setReminderMessage(
                                att.absent > 0
                                  ? `Attendance alert: ${stu.name} has ${att.absent} absence(s) recorded. Please submit a leave note if applicable.`
                                  : `Regular attendance reminder for ${stu.name} (${stu.className}).`
                              );
                            }}
                            title="Send Attendance Reminder"
                            className="p-1.5 text-amber-700 hover:bg-amber-50 rounded-lg cursor-pointer"
                          >
                            <BellRing className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingStudent({ ...stu })}
                            title="Edit Student & Address"
                            className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteStudent(stu.id);
                              notify('Student record removed.');
                            }}
                            title="Remove Student"
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {state.attendanceReminders.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Sent Attendance Reminders ({state.attendanceReminders.length})
              </h3>
              <div className="divide-y divide-slate-100">
                {state.attendanceReminders.map((rem) => {
                  const stu = state.students.find((s) => s.id === rem.studentId);
                  return (
                    <div key={rem.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <p className="font-bold text-slate-900">
                          {stu?.name || 'Student'} ({rem.className}) · {rem.sentAt}
                        </p>
                        <p className="text-slate-600 mt-0.5">{rem.message}</p>
                      </div>
                      <span
                        className={`font-semibold shrink-0 ${
                          rem.acknowledged ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {rem.acknowledged ? 'Acknowledged' : 'Unread'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'teachers' && (
        <div className="space-y-6">
          {/* Assign Classes & Subjects to Registered Teachers */}
          <form
            onSubmit={handleSaveTeacherAssignment}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Assign Classes & Subjects to Faculty
                </h2>
                <p className="text-xs text-slate-500">
                  Teachers register from the Teacher Sign Up screen; pick any registered teacher or
                  enter their login email to assign classes and subjects.
                </p>
              </div>
              <select
                value={assignTeacherId}
                onChange={(e) => selectTeacherForAssignment(e.target.value)}
                className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg"
              >
                {state.teachers.map((tch) => (
                  <option key={tch.id} value={tch.id}>
                    {tch.name} ({tch.email})
                  </option>
                ))}
                <option value="new">+ Add / Assign by Email</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Teacher Name"
                value={assignForm.name}
                onChange={(e) => setAssignForm({ ...assignForm, name: e.target.value })}
                className="px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                required
              />
              <input
                type="email"
                placeholder="Teacher Login Email"
                value={assignForm.email}
                onChange={(e) => setAssignForm({ ...assignForm, email: e.target.value })}
                className="px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                required
              />
              <input
                type="text"
                placeholder="Department (e.g. Science)"
                value={assignForm.department}
                onChange={(e) => setAssignForm({ ...assignForm, department: e.target.value })}
                className="px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">Assign Classes</p>
                <div className="flex flex-wrap gap-2">
                  {state.classes.map((cls) => {
                    const checked = assignForm.assignedClasses.includes(cls);
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => toggleClassInAssign(cls)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                          checked ? 'theme-btn-primary' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {cls}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">Assign Subjects</p>
                <div className="flex flex-wrap gap-2">
                  {state.subjects.map((sub) => {
                    const checked = assignForm.subjects.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleSubjectInAssign(sub)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                          checked ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold theme-btn-primary rounded-lg cursor-pointer"
              >
                Save Teacher Assignments
              </button>
            </div>
          </form>

          {/* Full Faculty Directory */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Full Faculty Directory ({state.teachers.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Registered teachers, contact info, and assigned classes/subjects.
                </p>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {state.teachers.map((tch) => (
                <div
                  key={tch.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900">
                      {tch.name}{' '}
                      <span className="text-xs font-mono text-slate-500">({tch.employeeCode})</span>
                    </p>
                    <p className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {tch.email}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {tch.phone}
                      </span>
                      <span>{tch.department}</span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Classes:{' '}
                      <span className="font-semibold text-slate-900">
                        {tch.assignedClasses.length > 0
                          ? tch.assignedClasses.join(', ')
                          : 'Pending Assignment'}
                      </span>{' '}
                      · Subjects:{' '}
                      <span className="font-semibold text-slate-900">
                        {tch.subjects.length > 0 ? tch.subjects.join(', ') : 'Pending Assignment'}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => selectTeacherForAssignment(tch.id)}
                      className="px-3 py-1.5 text-xs font-semibold theme-soft-surface rounded-lg cursor-pointer"
                    >
                      Assign Classes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteTeacher(tch.id);
                        notify('Teacher removed.');
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Teacher Attendance Register */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {t('teacherAttendance')} Register
                </h2>
                <p className="text-xs text-slate-500">
                  Mark daily attendance for school faculty members.
                </p>
              </div>
              <input
                type="date"
                value={teacherAttDate}
                onChange={(e) => setTeacherAttDate(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
              />
            </div>

            <div className="divide-y divide-slate-100 p-4">
              {state.teachers.map((tch: Teacher) => {
                const status = getTeacherAttStatus(tch.id);
                return (
                  <div
                    key={tch.id}
                    className="py-3.5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {tch.name}{' '}
                        <span className="text-xs font-mono text-slate-500">
                          ({tch.employeeCode})
                        </span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {tch.department} ·{' '}
                        {tch.assignedClasses.length > 0
                          ? tch.assignedClasses.join(', ')
                          : 'No classes assigned yet'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {(['Present', 'Leave', 'Absent'] as TeacherAttendanceStatus[]).map((st) => {
                        const active = status === st;
                        const activeCls =
                          st === 'Present'
                            ? 'bg-emerald-700 text-white'
                            : st === 'Leave'
                              ? 'bg-amber-600 text-white'
                              : 'bg-red-600 text-white';
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => {
                              markTeacherAttendance(tch.id, teacherAttDate, st);
                              notify(`Marked ${tch.name} as ${st} on ${teacherAttDate}.`);
                            }}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                              active ? activeCls : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'marks' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Class-Wise Student Marks & Results Verification
              </h2>
              <p className="text-xs text-slate-500">
                Inspect marks entered by subject teachers by class and exam before sign-off.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={markClassFilter}
                onChange={(e) => setMarkClassFilter(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg"
              >
                <option value="All">All Classes</option>
                {state.classes.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
              <select
                value={markExamFilter}
                onChange={(e) => setMarkExamFilter(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg"
              >
                <option value="All">All Exams</option>
                {distinctExamNames.map((ex) => (
                  <option key={ex} value={ex}>
                    {ex}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Student</th>
                  <th className="px-6 py-3">Exam & Subject</th>
                  <th className="px-6 py-3 text-right">Score</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMarks.map((m) => {
                  const stu = state.students.find((s) => s.id === m.studentId);
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-900">{stu?.name || 'Unknown'}</p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {m.className} · Roll #{stu?.rollNumber}
                        </p>
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-900">{m.subject}</p>
                        <p className="text-xs text-slate-500">{m.examName}</p>
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono font-bold tabular-nums text-slate-900">
                        {m.score}/{m.maxScore} ({m.grade})
                      </td>
                      <td className="px-6 py-3.5 text-xs font-semibold">
                        {m.verifiedByAdmin ? (
                          <span className="text-emerald-700 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Verified
                          </span>
                        ) : (
                          <span className="text-amber-700">Pending Review</span>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            verifyMark(m.id, !m.verifiedByAdmin);
                            notify(m.verifiedByAdmin ? 'Verification reverted.' : 'Mark verified!');
                          }}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                            m.verifiedByAdmin
                              ? 'bg-slate-100 text-slate-700'
                              : 'bg-emerald-700 text-white hover:bg-emerald-800'
                          }`}
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>{m.verifiedByAdmin ? 'Unverify' : 'Verify'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteMark(m.id);
                            notify('Mark entry deleted.');
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'schedules' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Day-Wise Timetable Manager */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Publish Class Timetable (08:45 AM – 03:30 PM)
              </h2>
              <p className="text-xs text-slate-500">
                Assign period timings, subjects, and staff members; syncs directly to Teacher &
                Student portals.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addTimetableSlot(ttForm);
                notify('Timetable slot added and synced to Student & Teacher portals.');
              }}
              className="grid grid-cols-2 gap-3"
            >
              <select
                value={ttForm.className}
                onChange={(e) => setTtForm({ ...ttForm, className: e.target.value })}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              >
                {state.classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={ttForm.day}
                onChange={(e) => setTtForm({ ...ttForm, day: e.target.value as Weekday })}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              >
                {WEEKDAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={8}
                value={ttForm.period}
                onChange={(e) => setTtForm({ ...ttForm, period: Number(e.target.value) })}
                placeholder="Period"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
              />
              <input
                type="text"
                value={ttForm.timeRange}
                onChange={(e) => setTtForm({ ...ttForm, timeRange: e.target.value })}
                placeholder="08:45 AM - 09:30 AM"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
              />
              <select
                value={ttForm.subject}
                onChange={(e) => setTtForm({ ...ttForm, subject: e.target.value })}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              >
                {state.subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={ttForm.teacherName}
                onChange={(e) => setTtForm({ ...ttForm, teacherName: e.target.value })}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              >
                {state.teachers.map((tch) => (
                  <option key={tch.id} value={tch.name}>
                    {tch.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={ttForm.room}
                onChange={(e) => setTtForm({ ...ttForm, room: e.target.value })}
                placeholder="Room"
                className="col-span-2 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="col-span-2 py-2 text-xs font-semibold theme-btn-primary rounded-lg cursor-pointer"
              >
                Add Timetable Slot
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
              <select
                value={ttFilterClass}
                onChange={(e) => setTtFilterClass(e.target.value)}
                className="px-2.5 py-1 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg"
              >
                <option value="All">All Classes</option>
                {state.classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={ttFilterDay}
                onChange={(e) => setTtFilterDay(e.target.value)}
                className="px-2.5 py-1 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg"
              >
                <option value="All">All Days</option>
                {WEEKDAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {filteredTimetable.map((slot) => (
                <div key={slot.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900">
                      {slot.className} · {slot.day} P{slot.period} — {slot.subject}
                    </p>
                    <p className="text-slate-500">
                      {slot.timeRange} · {slot.teacherName} · {slot.room}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteTimetableSlot(slot.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Exam Schedule Manager (Exam-List-First View) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Publish Exam Schedule (Monthly / PT / Pre-Board)
              </h2>
              <p className="text-xs text-slate-500">
                Select an exam below to inspect its subject-wise dates synced to Students & Teachers.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addExamSchedule(exForm);
                notify('Exam schedule published to Student & Teacher portals.');
              }}
              className="grid grid-cols-2 gap-3"
            >
              <select
                value={exForm.className}
                onChange={(e) => setExForm({ ...exForm, className: e.target.value })}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              >
                {state.classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={exForm.examName}
                onChange={(e) => setExForm({ ...exForm, examName: e.target.value })}
                placeholder="Exam Name (e.g. Monthly Assessment)"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                required
              />
              <select
                value={exForm.subject}
                onChange={(e) => setExForm({ ...exForm, subject: e.target.value })}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              >
                {state.subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={exForm.date}
                onChange={(e) => setExForm({ ...exForm, date: e.target.value })}
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
              />
              <input
                type="text"
                value={exForm.timeRange}
                onChange={(e) => setExForm({ ...exForm, timeRange: e.target.value })}
                placeholder="09:30 AM - 12:30 PM"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                value={exForm.room}
                onChange={(e) => setExForm({ ...exForm, room: e.target.value })}
                placeholder="Hall / Room"
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                value={exForm.syllabusUnits}
                onChange={(e) => setExForm({ ...exForm, syllabusUnits: e.target.value })}
                placeholder="Syllabus Units..."
                className="col-span-2 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
              <button
                type="submit"
                className="col-span-2 py-2 text-xs font-semibold theme-btn-primary rounded-lg cursor-pointer"
              >
                Publish Exam Subject Date
              </button>
            </form>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setSelectedAdminExam('All')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                  selectedAdminExam === 'All'
                    ? 'theme-btn-primary'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                All Exams
              </button>
              {examScheduleGroups.map((exName) => (
                <button
                  key={exName}
                  type="button"
                  onClick={() => setSelectedAdminExam(exName)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                    selectedAdminExam === exName
                      ? 'theme-btn-primary'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {exName}
                </button>
              ))}
            </div>

            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {filteredExamSchedules.map((ex) => (
                <div key={ex.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900">
                      {ex.className} · {ex.subject}{' '}
                      <span className="font-normal text-slate-500">({ex.examName})</span>
                    </p>
                    <p className="text-slate-500 tabular-nums">
                      {ex.date} · {ex.timeRange} · {ex.room}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteExamSchedule(ex.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'activities' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!actForm.title.trim()) return;
              addActivity({
                ...actForm,
                title: actForm.title.trim(),
              });
              setActForm({
                ...actForm,
                title: '',
                venue: '',
                organizer: '',
                description: '',
              });
              notify('Competition / Extracurricular published to all students & teachers.');
            }}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900">
              Publish Competition / Event (Event Date, Last Date & Staff Contact)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Competition / Event Title
                </label>
                <input
                  type="text"
                  placeholder="Event Title"
                  value={actForm.title}
                  onChange={(e) => setActForm({ ...actForm, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={actForm.category}
                  onChange={(e) =>
                    setActForm({ ...actForm, category: e.target.value as ActivityCategory })
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Date
                </label>
                <input
                  type="date"
                  value={actForm.date}
                  onChange={(e) => setActForm({ ...actForm, date: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Last Date to Register
                </label>
                <input
                  type="date"
                  value={actForm.registrationDeadline}
                  onChange={(e) =>
                    setActForm({ ...actForm, registrationDeadline: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Staff Name
                </label>
                <input
                  type="text"
                  placeholder="Staff Coordinator Name"
                  value={actForm.contactStaffName}
                  onChange={(e) => setActForm({ ...actForm, contactStaffName: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Staff Contact Phone
                </label>
                <input
                  type="text"
                  placeholder="+91 94440 12000"
                  value={actForm.contactStaffPhone}
                  onChange={(e) => setActForm({ ...actForm, contactStaffPhone: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Venue</label>
                <input
                  type="text"
                  placeholder="Venue"
                  value={actForm.venue}
                  onChange={(e) => setActForm({ ...actForm, venue: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Organizer
                </label>
                <input
                  type="text"
                  placeholder="Organizer"
                  value={actForm.organizer}
                  onChange={(e) => setActForm({ ...actForm, organizer: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
                <input
                  type="text"
                  placeholder="10:00 AM"
                  value={actForm.deadlineOrTime}
                  onChange={(e) => setActForm({ ...actForm, deadlineOrTime: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <textarea
              rows={2}
              placeholder="Event details & participation guidelines..."
              value={actForm.description}
              onChange={(e) => setActForm({ ...actForm, description: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold theme-btn-primary rounded-lg cursor-pointer"
              >
                Publish Event
              </button>
            </div>
          </form>

          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {state.activities.map((act) => {
              const regs = state.activityRegistrations.filter((r) => r.activityId === act.id);
              const regNames = regs
                .map((r) => state.students.find((s) => s.id === r.studentId)?.name)
                .filter(Boolean);
              return (
                <div key={act.id} className="p-5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-teal-700">
                      {act.category} · Event: {act.date} · Last Date to Register:{' '}
                      {act.registrationDeadline}
                    </p>
                    <p className="text-sm font-bold text-slate-900">{act.title}</p>
                    <p className="text-xs text-slate-600">
                      Contact Staff: <span className="font-semibold">{act.contactStaffName}</span>{' '}
                      ({act.contactStaffPhone}) · Venue: {act.venue}
                    </p>
                    <p className="text-xs theme-text-accent font-semibold tabular-nums">
                      Registered Students ({regs.length}):{' '}
                      {regNames.length > 0 ? regNames.join(', ') : 'None yet'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteActivity(act.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'school' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateSchoolInfo(schoolForm);
            notify('School profile updated across all portals.');
          }}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-3xl"
        >
          <h2 className="text-base font-bold text-slate-900">School Profile & Academic Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                School Name
              </label>
              <input
                type="text"
                value={schoolForm.name}
                onChange={(e) => setSchoolForm({ ...schoolForm, name: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Academic Year
              </label>
              <input
                type="text"
                value={schoolForm.academicYear}
                onChange={(e) => setSchoolForm({ ...schoolForm, academicYear: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Principal Name
              </label>
              <input
                type="text"
                value={schoolForm.principalName}
                onChange={(e) => setSchoolForm({ ...schoolForm, principalName: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Super Admin Login Email
              </label>
              <input
                type="email"
                value={schoolForm.contactEmail}
                onChange={(e) => setSchoolForm({ ...schoolForm, contactEmail: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                CBSE Affiliation & School Code
              </label>
              <input
                type="text"
                value={schoolForm.affiliationBoard}
                onChange={(e) =>
                  setSchoolForm({ ...schoolForm, affiliationBoard: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                School Address
              </label>
              <input
                type="text"
                value={schoolForm.address}
                onChange={(e) => setSchoolForm({ ...schoolForm, address: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold theme-btn-primary rounded-lg cursor-pointer"
            >
              Save School Settings
            </button>
          </div>
        </form>
      )}
    </AppShell>
  );
}
