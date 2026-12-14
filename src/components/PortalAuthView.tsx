import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  GraduationCap,
  Laptop,
  ShieldCheck,
  Smartphone,
  Trophy,
  Users,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { ACTIVITIES_IMAGE, HERO_CAMPUS_IMAGE, SUBJECT_IMAGES } from '../data/seedData';
import { getSubjectColorStyle } from '../data/themes';
import { MonitorFrame } from './MonitorFrame';
import { ThemeColorPicker } from './ThemeColorPicker';

type AuthPortalTab = 'student_parent' | 'teacher' | 'super_admin';

export function PortalAuthView() {
  const {
    state,
    t,
    loginStudentOrParent,
    registerStudentApplication,
    loginAsTeacher,
    registerTeacherAccount,
    loginAsAdmin,
    quickLaunchPortal,
  } = useSchool();

  const [selectedRole, setSelectedRole] = useState<AuthPortalTab>('student_parent');

  // Student / Parent Unified Login & Sign Up
  const [studentAuthMode, setStudentAuthMode] = useState<'signin' | 'register'>('signin');
  const [studentLoginEmail, setStudentLoginEmail] = useState<string>('radha.parent@example.com');
  const [studentLoginPassword, setStudentLoginPassword] = useState<string>('student123');
  const [regForm, setRegForm] = useState({
    name: '',
    className: state.classes[0] || 'Grade 10-A',
    rollNumber: '',
    guardianType: 'Parent' as 'Parent' | 'Guardian',
    parentName: '',
    parentEmail: '',
    parentPhone: '',
    address: '',
    password: '',
  });
  const [registeredStudentId, setRegisteredStudentId] = useState<string | null>(null);
  const [registeredSuccessMsg, setRegisteredSuccessMsg] = useState<string | null>(null);

  // Teacher Login & Sign Up
  const [teacherAuthMode, setTeacherAuthMode] = useState<'signin' | 'register'>('signin');
  const [teacherEmail, setTeacherEmail] = useState<string>('anitha.math@vidyahub.edu');
  const [teacherPassword, setTeacherPassword] = useState<string>('teacher123');
  const [teacherRegForm, setTeacherRegForm] = useState({
    name: '',
    email: '',
    department: '',
    phone: '',
    password: '',
  });
  const [registeredTeacherId, setRegisteredTeacherId] = useState<string | null>(null);
  const [teacherRegSuccessMsg, setTeacherRegSuccessMsg] = useState<string | null>(null);

  // Admin Login
  const [adminEmail, setAdminEmail] = useState<string>(state.schoolInfo.contactEmail);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedPreviewImgs, setFailedPreviewImgs] = useState<Record<string, boolean>>({});

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setRegisteredSuccessMsg(null);
    setTeacherRegSuccessMsg(null);

    if (selectedRole === 'student_parent') {
      if (studentAuthMode === 'register') {
        if (!regForm.password || regForm.password.length < 4) {
          setErrorMsg('Please set a login password of at least 4 characters.');
          return;
        }
        const regRes = registerStudentApplication({
          name: regForm.name.trim(),
          className: regForm.className,
          rollNumber: regForm.rollNumber.trim(),
          guardianType: regForm.guardianType,
          parentName: regForm.parentName.trim(),
          parentEmail: regForm.parentEmail.trim(),
          parentPhone: regForm.parentPhone.trim() || '+91 98400 00000',
          address: regForm.address.trim() || 'Chennai, Tamil Nadu',
          password: regForm.password,
          studentEmail: regForm.parentEmail.trim(),
          dob: '2011-06-15',
          bloodGroup: 'O+',
        });
        if (!regRes.ok && regRes.error) {
          setErrorMsg(regRes.error);
          return;
        }
        if (regRes.student) {
          setRegisteredStudentId(regRes.student.id);
          setRegisteredSuccessMsg(
            `Student registered successfully! Sign in anytime with ${regRes.student.parentEmail} and your password.`
          );
          setStudentLoginEmail(regRes.student.parentEmail);
          setStudentLoginPassword(regRes.student.password);
          setRegForm({
            name: '',
            className: regForm.className,
            rollNumber: '',
            guardianType: 'Parent',
            parentName: '',
            parentEmail: '',
            parentPhone: '',
            address: '',
            password: '',
          });
        }
        return;
      }

      const res = loginStudentOrParent(studentLoginEmail, studentLoginPassword, 'student');
      if (!res.ok && res.error) setErrorMsg(res.error);
      return;
    }

    if (selectedRole === 'teacher') {
      if (teacherAuthMode === 'register') {
        if (!teacherRegForm.password || teacherRegForm.password.length < 4) {
          setErrorMsg('Please enter a password of at least 4 characters.');
          return;
        }
        const regRes = registerTeacherAccount({
          name: teacherRegForm.name,
          email: teacherRegForm.email,
          department: teacherRegForm.department,
          phone: teacherRegForm.phone,
          password: teacherRegForm.password,
        });
        if (!regRes.ok && regRes.error) {
          setErrorMsg(regRes.error);
          return;
        }
        if (regRes.teacher) {
          setRegisteredTeacherId(regRes.teacher.id);
          setTeacherRegSuccessMsg(
            `Teacher registered (${regRes.teacher.name}). Super Admin can now assign your classes & subjects.`
          );
          setTeacherEmail(regRes.teacher.email);
          setTeacherPassword(regRes.teacher.password);
          setTeacherRegForm({ name: '', email: '', department: '', phone: '', password: '' });
        }
        return;
      }

      const res = loginAsTeacher(teacherEmail, teacherPassword);
      if (!res.ok && res.error) setErrorMsg(res.error);
      return;
    }

    const res = loginAsAdmin(adminEmail);
    if (!res.ok && res.error) setErrorMsg(res.error);
  };

  const scrollToLogin = () => {
    document.getElementById('portal-login-card')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <MonitorFrame
      titleLabel="VidyaHub CBSE School Website"
      urlPath=""
      rightAction={
        <button
          type="button"
          onClick={() =>
            quickLaunchPortal('student', state.students[0]?.id || 'stu-101', 'app')
          }
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl shadow-xs cursor-pointer whitespace-nowrap"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Preview Android App</span>
        </button>
      }
    >
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="shrink-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
          >
            VidyaHub
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#portals"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Portals
            </a>
            <a
              href="#classes"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Online Classes
            </a>
            <a
              href="#competitions"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Competitions
            </a>
            <a
              href="#schedules"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Schedules
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={scrollToLogin}
              className="px-4 py-2 text-sm font-semibold theme-btn-primary rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('signIn')}
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50 text-slate-900">
        {/* Main Hero & Role Login Split */}
        <main id="top" className="max-w-7xl mx-auto px-6 py-8 lg:py-12 space-y-14">
          {/* School Info & Color Theme Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="text-sm text-slate-600">
              <span className="font-semibold text-slate-900">{state.schoolInfo.name}</span>
              <span className="mx-2 text-slate-400" aria-hidden="true">
                ·
              </span>
              <span>{state.schoolInfo.affiliationBoard}</span>
              <span className="mx-2 text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">Academic Year {state.schoolInfo.academicYear}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ThemeColorPicker />
            </div>
          </div>

          {/* 2-Column Hero Split */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Visual Campus Showcase & Headline */}
            <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-8 space-y-5">
                <p className="text-xs font-semibold tracking-wide theme-text-accent">
                  CBSE School · Students & Parents · Teachers · Super Admin
                </p>
                <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
                  CBSE School Attendance, Homework Signatures & NCERT Video Portal
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                  Students and teachers register directly from their portals. Teachers record attendance, marks, homework, and NCERT video lessons—instantly synced across Student, Parent, and Super Admin dashboards.
                </p>
              </div>

              <div className="relative h-64 lg:h-80 w-full bg-slate-100 border-t border-slate-200">
                {!heroImgFailed ? (
                  <img
                    src={HERO_CAMPUS_IMAGE}
                    alt="VidyaHub School Campus"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-teal-50 text-slate-700 p-6">
                    <GraduationCap className="w-10 h-10 text-blue-700 mb-2" />
                    <p className="font-semibold">{state.schoolInfo.name}</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent p-6 text-white">
                  <p className="text-sm font-medium">{state.schoolInfo.address}</p>
                </div>
              </div>
            </div>

            {/* Right: Interactive Role Sign In / Sign Up Panel */}
            <div
              id="portal-login-card"
              className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between"
            >
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Portal Sign In & Sign Up</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Student & Parent share one unified email and password account.
                  </p>
                </div>

                {/* Segmented Role Tabs */}
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  {(
                    [
                      { id: 'student_parent', label: 'Student / Parent' },
                      { id: 'teacher', label: 'Teacher' },
                      { id: 'super_admin', label: 'Super Admin' },
                    ] as const
                  ).map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => {
                        setSelectedRole(role.id);
                        setErrorMsg(null);
                      }}
                      className={`px-2.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        selectedRole === role.id
                          ? 'bg-white theme-text-accent shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {role.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  {selectedRole === 'student_parent' && (
                    <>
                      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                        <button
                          type="button"
                          onClick={() => {
                            setStudentAuthMode('signin');
                            setErrorMsg(null);
                          }}
                          className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                            studentAuthMode === 'signin'
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600'
                          }`}
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setStudentAuthMode('register');
                            setErrorMsg(null);
                            setRegisteredSuccessMsg(null);
                          }}
                          className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                            studentAuthMode === 'register'
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600'
                          }`}
                        >
                          New Student Sign Up
                        </button>
                      </div>

                      {studentAuthMode === 'signin' ? (
                        <>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Parent / Guardian Email
                            </label>
                            <input
                              type="email"
                              value={studentLoginEmail}
                              onChange={(e) => setStudentLoginEmail(e.target.value)}
                              placeholder="radha.parent@example.com"
                              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Password
                            </label>
                            <input
                              type="password"
                              value={studentLoginPassword}
                              onChange={(e) => setStudentLoginPassword(e.target.value)}
                              placeholder="Enter password (demo: student123)"
                              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                              required
                            />
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Both Student & Parent use the registered Parent/Guardian Email & Password.
                          </p>
                        </>
                      ) : (
                        <div className="space-y-2.5">
                          <input
                            type="text"
                            value={regForm.name}
                            onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                            placeholder="Student Full Name"
                            className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                            required
                          />
                          <div className="grid grid-cols-2 gap-2.5">
                            <select
                              value={regForm.className}
                              onChange={(e) =>
                                setRegForm({ ...regForm, className: e.target.value })
                              }
                              className="px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                            >
                              {state.classes.map((cls) => (
                                <option key={cls} value={cls}>
                                  {cls}
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              value={regForm.rollNumber}
                              onChange={(e) =>
                                setRegForm({ ...regForm, rollNumber: e.target.value })
                              }
                              placeholder="Roll No (e.g. 109)"
                              className="px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
                              required
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <select
                              value={regForm.guardianType}
                              onChange={(e) =>
                                setRegForm({
                                  ...regForm,
                                  guardianType: e.target.value as 'Parent' | 'Guardian',
                                })
                              }
                              className="px-2.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                            >
                              <option value="Parent">Parent</option>
                              <option value="Guardian">Guardian</option>
                            </select>
                            <input
                              type="text"
                              value={regForm.parentName}
                              onChange={(e) =>
                                setRegForm({ ...regForm, parentName: e.target.value })
                              }
                              placeholder="Parent / Guardian Name"
                              className="col-span-2 px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                              required
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            <input
                              type="email"
                              value={regForm.parentEmail}
                              onChange={(e) =>
                                setRegForm({ ...regForm, parentEmail: e.target.value })
                              }
                              placeholder="Parent Login Email"
                              className="px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                              required
                            />
                            <input
                              type="text"
                              value={regForm.parentPhone}
                              onChange={(e) =>
                                setRegForm({ ...regForm, parentPhone: e.target.value })
                              }
                              placeholder="Phone Number"
                              className="px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                              required
                            />
                          </div>
                          <input
                            type="text"
                            value={regForm.address}
                            onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                            placeholder="Residential Address"
                            className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                            required
                          />
                          <input
                            type="password"
                            value={regForm.password}
                            onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                            placeholder="Create Login Password"
                            className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                            required
                          />
                        </div>
                      )}
                    </>
                  )}

                  {selectedRole === 'teacher' && (
                    <>
                      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                        <button
                          type="button"
                          onClick={() => {
                            setTeacherAuthMode('signin');
                            setErrorMsg(null);
                          }}
                          className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                            teacherAuthMode === 'signin'
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600'
                          }`}
                        >
                          Teacher Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTeacherAuthMode('register');
                            setErrorMsg(null);
                            setTeacherRegSuccessMsg(null);
                          }}
                          className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                            teacherAuthMode === 'register'
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600'
                          }`}
                        >
                          Teacher Sign Up
                        </button>
                      </div>

                      {teacherAuthMode === 'signin' ? (
                        <>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              {t('teacherEmailLabel')}
                            </label>
                            <input
                              type="email"
                              value={teacherEmail}
                              onChange={(e) => setTeacherEmail(e.target.value)}
                              placeholder="anitha.math@vidyahub.edu"
                              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Password
                            </label>
                            <input
                              type="password"
                              value={teacherPassword}
                              onChange={(e) => setTeacherPassword(e.target.value)}
                              placeholder="Enter password (demo: teacher123)"
                              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                              required
                            />
                          </div>
                        </>
                      ) : (
                        <div className="space-y-2.5">
                          <input
                            type="text"
                            value={teacherRegForm.name}
                            onChange={(e) =>
                              setTeacherRegForm({ ...teacherRegForm, name: e.target.value })
                            }
                            placeholder="Teacher Full Name"
                            className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                            required
                          />
                          <input
                            type="email"
                            value={teacherRegForm.email}
                            onChange={(e) =>
                              setTeacherRegForm({ ...teacherRegForm, email: e.target.value })
                            }
                            placeholder="Teacher Login Email ID"
                            className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                            required
                          />
                          <div className="grid grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={teacherRegForm.department}
                              onChange={(e) =>
                                setTeacherRegForm({
                                  ...teacherRegForm,
                                  department: e.target.value,
                                })
                              }
                              placeholder="Department (e.g. Science)"
                              className="px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                              required
                            />
                            <input
                              type="text"
                              value={teacherRegForm.phone}
                              onChange={(e) =>
                                setTeacherRegForm({ ...teacherRegForm, phone: e.target.value })
                              }
                              placeholder="Phone Number"
                              className="px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                              required
                            />
                          </div>
                          <input
                            type="password"
                            value={teacherRegForm.password}
                            onChange={(e) =>
                              setTeacherRegForm({ ...teacherRegForm, password: e.target.value })
                            }
                            placeholder="Create Login Password"
                            className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                            required
                          />
                        </div>
                      )}
                    </>
                  )}

                  {selectedRole === 'super_admin' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t('adminEmailLabel')}
                      </label>
                      <input
                        type="email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="principal@vidyahub.edu"
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                        required
                      />
                    </div>
                  )}

                  {errorMsg && (
                    <div className="p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
                      {errorMsg}
                    </div>
                  )}

                  {registeredSuccessMsg && (
                    <div className="p-3.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg space-y-2">
                      <p>{registeredSuccessMsg}</p>
                      {registeredStudentId && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              quickLaunchPortal('student', registeredStudentId, 'app')
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                          >
                            Open Student App
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              quickLaunchPortal('student', registeredStudentId, 'web')
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-white border border-emerald-300 hover:bg-emerald-100 rounded-md cursor-pointer"
                          >
                            Open Student Website
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {teacherRegSuccessMsg && (
                    <div className="p-3.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg space-y-2">
                      <p>{teacherRegSuccessMsg}</p>
                      {registeredTeacherId && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              quickLaunchPortal('teacher', registeredTeacherId, 'app')
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                          >
                            Open Teacher App
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              quickLaunchPortal('teacher', registeredTeacherId, 'web')
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-white border border-emerald-300 hover:bg-emerald-100 rounded-md cursor-pointer"
                          >
                            Open Teacher Website
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold theme-btn-primary rounded-xl transition-colors cursor-pointer"
                  >
                    <span>
                      {selectedRole === 'student_parent' && studentAuthMode === 'register'
                        ? 'Register & Create Account'
                        : selectedRole === 'teacher' && teacherAuthMode === 'register'
                          ? 'Register Teacher Account'
                          : t('signIn')}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>

              {/* Quick Launch Portal Modes */}
              <div className="pt-5 mt-5 border-t border-slate-200 space-y-2.5">
                <p className="text-xs font-semibold text-slate-500">
                  Instant Demo Launch — All Portal Modes
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => quickLaunchPortal('student', 'stu-101', 'app')}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Smartphone className="w-3.5 h-3.5 shrink-0" />
                    <span>Student App</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickLaunchPortal('student', 'stu-101', 'web')}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Laptop className="w-3.5 h-3.5 shrink-0" />
                    <span>Student Website</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickLaunchPortal('teacher', 'tch-1', 'app')}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-teal-50 hover:text-teal-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Smartphone className="w-3.5 h-3.5 shrink-0" />
                    <span>Teacher App</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickLaunchPortal('teacher', 'tch-1', 'web')}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-teal-50 hover:text-teal-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Laptop className="w-3.5 h-3.5 shrink-0" />
                    <span>Teacher Website</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => quickLaunchPortal('parent', 'stu-101', 'web')}
                    className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span>Parent Portal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickLaunchPortal('super_admin', 'super_admin', 'web')}
                    className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Super Admin</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Full-Width 4-Column Live School Metrics Strip */}
          <section
            id="portals"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-2xl p-6"
          >
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">{t('totalStudents')}</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">
                {state.students.length}
              </p>
              <p className="text-xs text-slate-500">Across {state.classes.length} active classes</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">{t('totalTeachers')}</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">
                {state.teachers.length}
              </p>
              <p className="text-xs text-slate-500">Subject & class faculty</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">Recorded Lessons & PDFs</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">
                {state.lessons.length}
              </p>
              <p className="text-xs text-slate-500">Subject & unit-wise library</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">Competitions & Clubs</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">
                {state.activities.length}
              </p>
              <p className="text-xs text-slate-500">School & external events</p>
            </div>
          </section>

          {/* Colorful Online Classes Showcase */}
          <section id="classes" className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Colorful Unit-Wise Online Classes & Study Notes
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Pre-recorded topic videos and downloadable PDF notes organized by class, subject, and unit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => quickLaunchPortal('student', 'stu-101', 'web')}
                className="text-sm font-semibold text-blue-700 hover:underline whitespace-nowrap cursor-pointer"
              >
                Browse Student Library →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  subject: 'Mathematics',
                  units: 'Unit 1 · Polyhedra & Unit 2 · Trigonometry',
                  img: SUBJECT_IMAGES.Mathematics,
                },
                {
                  subject: 'Science',
                  units: 'Unit 1 · Optics Prism & Chlorophyll Lab',
                  img: SUBJECT_IMAGES.Science,
                },
                {
                  subject: 'Computer Science',
                  units: 'Unit 1 · STEM Robotics & Python Sensors',
                  img: SUBJECT_IMAGES['Computer Science'],
                },
              ].map((item) => {
                const style = getSubjectColorStyle(item.subject);
                return (
                  <div
                    key={item.subject}
                    className={`bg-white border ${style.borderClass} rounded-2xl overflow-hidden flex flex-col justify-between`}
                  >
                    <div className="h-44 bg-slate-100 overflow-hidden">
                      {!failedPreviewImgs[item.subject] ? (
                        <img
                          src={item.img}
                          alt={item.subject}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedPreviewImgs((prev) => ({ ...prev, [item.subject]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600 p-4">
                          <BookOpen className="w-8 h-8 mb-1.5" />
                          <span className="text-xs font-semibold">{item.subject}</span>
                        </div>
                      )}
                    </div>
                    <div className={`p-5 space-y-2 ${style.softBgClass}`}>
                      <p className={`text-xs font-semibold ${style.textClass}`}>
                        Grade 10-A · NCERT Video & PDF
                      </p>
                      <h3 className="text-lg font-bold text-slate-900">{item.subject}</h3>
                      <p className="text-sm text-slate-700">{item.units}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Extracurriculars & Competitions + Schedules Preview */}
          <section id="competitions" className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
              <div className="h-52 bg-slate-100 overflow-hidden">
                {!failedPreviewImgs.activities ? (
                  <img
                    src={ACTIVITIES_IMAGE}
                    alt="School Extracurricular Activities and Competitions"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedPreviewImgs((prev) => ({ ...prev, activities: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-slate-100 text-amber-800 p-4">
                    <Trophy className="w-9 h-9 mb-2" />
                    <span className="text-sm font-semibold">
                      School Activities & Competitions
                    </span>
                  </div>
                )}
              </div>
              <div className="p-6 space-y-4 flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">
                    School, Mentor & External Competitions
                  </h3>
                  <Trophy className="w-5 h-5 text-amber-600" />
                </div>
                <div className="divide-y divide-slate-100">
                  {state.activities.slice(0, 3).map((act) => (
                    <div key={act.id} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-xs font-medium text-slate-500">
                        {act.category} · Event: {act.date} · Last Date: {act.registrationDeadline}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">{act.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Contact Staff: {act.contactStaffName} ({act.contactStaffPhone})
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div
              id="schedules"
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">
                    Upcoming Exam Schedules & Daily Timetable
                  </h3>
                  <Calendar className="w-5 h-5 text-blue-700" />
                </div>
                <div className="divide-y divide-slate-100">
                  {state.examSchedules.slice(0, 4).map((ex) => (
                    <div key={ex.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {ex.subject} · {ex.className}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {ex.examName} · {ex.syllabusUnits}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-semibold text-blue-700 tabular-nums">{ex.date}</p>
                        <p className="text-xs text-slate-500 tabular-nums">{ex.timeRange}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <BookOpen className="w-4 h-4 text-teal-700" />
                  <span>Real-time updates from Super Admin & Teachers</span>
                </div>
                <button
                  type="button"
                  onClick={scrollToLogin}
                  className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  Log in to view full schedule →
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    </MonitorFrame>
  );
}
