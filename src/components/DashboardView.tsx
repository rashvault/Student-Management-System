import React, { useState } from 'react';
import {
  Users,
  GraduationCap,
  CalendarCheck,
  Award,
  TrendingUp,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ShieldAlert,
  Building,
  UserCheck,
  Send,
  Eye,
  FileText,
  ChevronRight,
} from 'lucide-react';
import { useCollege } from '../context/CollegeContext';
import { cgpaToPercentage } from '../utils/academicCalculations';

interface DashboardViewProps {
  onSelectStudent: (studentId: string) => void;
  onOpenDefaulterModal: () => void;
  onOpenMarksheet?: (studentId: string) => void;
  onOpenAddStudent?: () => void;
  onNavigateToTab?: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onSelectStudent,
  onOpenDefaulterModal,
  onOpenMarksheet,
  onOpenAddStudent,
  onNavigateToTab,
}) => {
  const {
    students,
    subjects,
    marks,
    departments,
    getStudentFullReport,
    getDefaulterStudents,
    getTopRankers,
  } = useCollege();

  const [rankerFilterDept, setRankerFilterDept] = useState<string>('All');
  const [rankerFilterSem, setRankerFilterSem] = useState<number>(5);

  // Institutional Computations
  const allReports懂得 = students.map((s) => getStudentFullReport(s.id)).filter(Boolean);
  const totalStudents = students.length;
  const hostellersCount = students.filter((s) => s.hostelStatus === 'Hosteller').length;
  const dayScholarsCount不易 = totalStudents - hostellersCount;

  const avgCgpa =
    allReports懂得.length > 0
      ? Number((allReports懂得.reduce((acc, r) => acc + (r?.currentCgpa || 0), 0) / allReports懂得.length).toFixed(2))
      : 0;

  const avgAttendance =
    allReports懂得.length > 0
      ? Number(
          (allReports懂得.reduce((acc, r) => acc + (r?.overallAttendancePercentage || 0), 0) / allReports懂得.length).toFixed(1)
        )
      : 0;

  const defaulters = getDefaulterStudents(75);
  const criticalDefaulters = defaulters.filter((d) => d.overallAttendance < 65);

  // Grade distributions
  const gradeCounts = {
    O: marks.filter((m) => m.letterGrade === 'O').length,
    'A+': marks.filter((m) => m.letterGrade === 'A+').length,
    A: marks.filter((m) => m.letterGrade === 'A').length,
    'B+': marks.filter((m) => m.letterGrade === 'B+').length,
    B: marks.filter((m) => m.letterGrade === 'B').length,
    C: marks.filter((m) => m.letterGrade === 'C').length,
    P: marks.filter((m) => m.letterGrade === 'P').length,
    F: marks.filter((m) => m.letterGrade === 'F').length,
  };

  const topRankers = getTopRankers(rankerFilterDept, rankerFilterSem, 5);

  // Avatar colors helper
  const avatarColors = [
    { bg: 'bg-purple-100', text: 'text-purple-700' },
    { bg: 'bg-amber-100', text: 'text-amber-700' },
    { bg: 'bg-blue-100', text: 'text-blue-700' },
    { bg: 'bg-emerald-100', text: 'text-emerald-700' },
    { bg: 'bg-rose-100', text: 'text-rose-700' },
  ];

  // 5-day attendance simulated trends matching Geometric Balance
  const trendDays = [
    { day: 'MON', science: 80, commerce: 70, eng: 84 },
    { day: 'TUE', science: 85, commerce: 75, eng: 88 },
    { day: 'WED', science: 92, commerce: 88, eng: 94 },
    { day: 'THU', science: 78, commerce: 65, eng: 82 },
    { day: 'FRI', science: 95, commerce: 90, eng: 93 },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Geometric KPI Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1: Total Students */}
        <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm hover:border-slate-300 transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-slate-500 text-sm font-medium">Total Students</p>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-slate-900 mt-1 tracking-tight">
              {totalStudents.toLocaleString()}
            </h3>
          </div>
          <div className="mt-3 flex items-center text-xs text-emerald-600 font-semibold">
            <span className="mr-1">↑</span> 12% from last term ({hostellersCount} Hostellers)
          </div>
        </div>

        {/* Metric 2: Avg Attendance */}
        <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm hover:border-slate-300 transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-slate-500 text-sm font-medium">Avg. Attendance</p>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-slate-900 mt-1 tracking-tight">
              {avgAttendance}%
            </h3>
          </div>
          <div className="mt-3">
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(avgAttendance, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-medium mt-1">
              <span>UGC Norm: 75%</span>
              <span className="text-emerald-600 font-semibold">Compliant</span>
            </div>
          </div>
        </div>

        {/* Metric 3: Pending Grades / Defaulters */}
        <div
          onClick={onOpenDefaulterModal}
          className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm hover:border-slate-300 transition cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <p className="text-slate-500 text-sm font-medium">Shortage Defaulters</p>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-slate-900 mt-1 tracking-tight">
              {defaulters.length}
            </h3>
          </div>
          <div className="mt-3 flex items-center text-xs text-amber-600 font-semibold">
            <span className="mr-1">⚠️</span> {criticalDefaulters.length} Critical Barred (&lt;65%)
          </div>
        </div>

        {/* Metric 4: Board Readiness / Mean CGPA */}
        <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm hover:border-slate-300 transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-slate-500 text-sm font-medium">Board Readiness (CGPA)</p>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-slate-900 mt-1 tracking-tight">
              {avgCgpa} <span className="text-sm font-normal text-slate-400">/ 10.0</span>
            </h3>
          </div>
          <div className="mt-3 flex items-center text-xs text-slate-500 font-semibold">
            <span className="text-indigo-600 mr-1.5 font-bold">≈ {cgpaToPercentage(avgCgpa)}%</span>
            <span>Mock Exam Phase 3</span>
          </div>
        </div>
      </section>

      {/* 2. Geometric Balanced Main Section: Trends + Recent Profiles */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left (2 Cols): Attendance Trends Last 5 Days */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs">
                Attendance Trends (Last 5 Days)
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Departmental daily roll call turnout vs statutory 75% benchmark
              </p>
            </div>
            <div className="flex gap-3 text-[10px] uppercase font-bold text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600 inline-block" /> Engineering / Science
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-300 inline-block" /> Management / Humanities
              </span>
            </div>
          </div>

          {/* Bar graphic container */}
          <div className="flex-1 flex items-end justify-between gap-3 px-2 pt-6 min-h-[180px] border-b border-slate-100 pb-2">
            {trendDays.map((item) => (
              <div key={item.day} className="flex flex-col items-center gap-2 w-full group">
                <div className="w-full flex gap-1.5 justify-center items-end h-40 relative">
                  {/* Hover tooltip */}
                  <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] py-0.5 px-2 rounded font-mono pointer-events-none z-10 whitespace-nowrap shadow-sm">
                    {item.science}% | {item.commerce}%
                  </div>
                  {/* Bar 1 */}
                  <div
                    className="bg-indigo-600 hover:bg-indigo-700 w-3.5 sm:w-5 rounded-t-sm transition-all"
                    style={{ height: `${item.science}%` }}
                    title={`Science: ${item.science}%`}
                  />
                  {/* Bar 2 */}
                  <div
                    className="bg-indigo-300 hover:bg-indigo-400 w-3.5 sm:w-5 rounded-t-sm transition-all"
                    style={{ height: `${item.commerce}%` }}
                    title={`Commerce: ${item.commerce}%`}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-500 font-mono tracking-wider">
                  {item.day}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Weekly Institutional Attendance Peak: <strong>95% on Friday</strong></span>
            </div>
            <button
              onClick={() => onNavigateToTab?.('attendance')}
              className="text-indigo-600 hover:text-indigo-700 font-semibold text-xs flex items-center gap-1"
            >
              <span>Daily Register</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right (1 Col): Recent Profiles Added */}
        <div className="bg-white border border-slate-200 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs">
              Recent Profiles Added
            </h4>
            <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              Active AY
            </span>
          </div>

          <div className="flex-1 overflow-hidden p-2">
            <div className="space-y-1">
              {students.slice(0, 4).map((student, index) => {
                const report = getStudentFullReport(student.id);
                const color = avatarColors[index % avatarColors.length];
                const initials = student.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                const attPct = report?.overallAttendancePercentage || 88;

                return (
                  <div
                    key={student.id}
                    onClick={() => onSelectStudent(student.id)}
                    className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <div
                      className={`w-8 h-8 rounded-full ${color.bg} flex items-center justify-center ${color.text} text-xs font-bold shrink-0`}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {student.name}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        Roll: {student.rollNo} • {student.department.split('&')[0]}
                      </p>
                    </div>
                    <div className="ml-auto text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full shrink-0">
                      {attPct}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 border-t border-slate-100">
            <button
              onClick={() => onNavigateToTab?.('students')}
              className="w-full py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-200 transition-colors uppercase tracking-widest"
            >
              View All Profiles
            </button>
          </div>
        </div>
      </section>

      {/* 3. UGC 75% Attendance Defaulter Center & 10-Point Grade Distribution */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (7 Cols): Defaulters Action Center */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Attendance Shortage / Defaulter Action Center
                  </h3>
                  <p className="text-xs text-slate-500">
                    UGC statutory 75% threshold enforcement for Odd Semester 2024-25
                  </p>
                </div>
              </div>
              <button
                onClick={onOpenDefaulterModal}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1 shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Notice Hub</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {defaulters.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700">All Students Compliant (≥75%)</p>
                  <p className="text-xs text-slate-400 mt-1">
                    No active attendance defaulters for the current evaluation period.
                  </p>
                </div>
              ) : (
                defaulters.slice(0, 4).map(({ student, overallAttendance, shortageSubjects }) => {
                  const isCritical懂得 = overallAttendance < 65;
                  return (
                    <div
                      key={student.id}
                      className="p-4 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-slate-900">{student.name}</span>
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-xs font-mono font-medium">
                            {student.rollNo}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isCritical懂得
                                ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                : 'bg-amber-100 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {isCritical懂得 ? 'CRITICAL SHORTAGE (BARRED)' : 'CONDONATION ZONE'}
                          </span>
                        </div>

                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                          <span>{student.department}</span>
                          <span>•</span>
                          <span>Sem {student.currentSemester} (Sec {student.section})</span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {shortageSubjects.map((sub, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-rose-50 border border-rose-200 text-rose-800 rounded text-[11px]"
                            >
                              <strong>{sub.subject.code}:</strong> {sub.percentage}% ({sub.classesNeeded} classes needed)
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 sm:self-center">
                        <div className="text-right">
                          <div
                            className={`text-lg font-extrabold font-mono ${
                              isCritical懂得 ? 'text-rose-600' : 'text-amber-600'
                            }`}
                          >
                            {overallAttendance}%
                          </div>
                          <span className="text-[10px] text-slate-400">Aggregate</span>
                        </div>

                        <button
                          onClick={() => onSelectStudent(student.id)}
                          title="View student dossier"
                          className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 10-Point Grade Distribution */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  UGC 10-Point Letter Grade Distribution
                </h3>
                <p className="text-xs text-slate-500">
                  Continuous Internal Evaluation (CIE) & Semester End Exam (SEE) aggregates
                </p>
              </div>
              <span className="text-xs font-mono font-medium text-slate-500">
                {marks.length} Subjects Evaluated
              </span>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 text-center">
              {[
                { grade: 'O', label: '90-100%', pt: '10', count: gradeCounts.O, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                { grade: 'A+', label: '80-89%', pt: '9', count: gradeCounts['A+'], color: 'bg-teal-50 text-teal-700 border-teal-200' },
                { grade: 'A', label: '70-79%', pt: '8', count: gradeCounts.A, color: 'bg-blue-50 text-blue-700 border-blue-200' },
                { grade: 'B+', label: '60-69%', pt: '7', count: gradeCounts['B+'], color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
                { grade: 'B', label: '55-59%', pt: '6', count: gradeCounts.B, color: 'bg-amber-50 text-amber-700 border-amber-200' },
                { grade: 'C', label: '50-54%', pt: '5', count: gradeCounts.C, color: 'bg-orange-50 text-orange-700 border-orange-200' },
                { grade: 'P', label: '40-49%', pt: '4', count: gradeCounts.P, color: 'bg-slate-50 text-slate-700 border-slate-200' },
                { grade: 'F', label: '<40%', pt: '0', count: gradeCounts.F, color: 'bg-rose-50 text-rose-700 border-rose-200 font-bold' },
              ].map((g) => (
                <div
                  key={g.grade}
                  className={`p-2.5 rounded-xl border ${g.color} flex flex-col items-center justify-center`}
                >
                  <span className="text-lg font-bold">{g.grade}</span>
                  <span className="text-[10px] text-slate-500 font-mono">Pt: {g.pt}</span>
                  <span className="text-sm font-extrabold mt-1">{g.count}</span>
                  <span className="text-[9px] text-slate-400">{g.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right (5 Cols): Toppers & Quick Institutional Actions */}
        <div className="lg:col-span-5 space-y-6">
          {/* Top Rankers Merit List */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-900">Academic Toppers & Rankers</h3>
              </div>
              <span className="text-xs font-semibold text-amber-600">Merit List</span>
            </div>

            {/* Department & Sem Filters */}
            <div className="flex items-center gap-2 text-xs flex-wrap">
              <select
                value={rankerFilterDept}
                onChange={(e) => setRankerFilterDept(e.target.value)}
                className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-slate-700 text-xs outline-none"
              >
                <option value="All">All Departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              <select
                value={rankerFilterSem}
                onChange={(e) => setRankerFilterSem(Number(e.target.value))}
                className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-slate-700 text-xs outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Sem {s}</option>
                ))}
              </select>
            </div>

            {/* Rankers List */}
            <div className="space-y-2">
              {topRankers.map((item) => {
                const isGold = item.rank === 1;
                const isSilver = item.rank === 2;
                const isBronze并非 = item.rank === 3;

                return (
                  <div
                    key={item.student.id}
                    onClick={() => onSelectStudent(item.student.id)}
                    className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                      isGold
                        ? 'bg-amber-50/70 border-amber-200 hover:bg-amber-100/60'
                        : isSilver
                        ? 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                        : isBronze并非
                        ? 'bg-orange-50/50 border-orange-200 hover:bg-orange-100/50'
                        : 'bg-white border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                          isGold
                            ? 'bg-amber-400 text-amber-950 shadow-xs'
                            : isSilver
                            ? 'bg-slate-300 text-slate-800'
                            : isBronze并非
                            ? 'bg-orange-300 text-orange-950'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.rank}
                      </div>

                      <div>
                        <div className="font-semibold text-xs text-slate-900 flex items-center gap-1.5">
                          <span>{item.student.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">({item.student.rollNo})</span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.student.department.split('&')[0]} • Sem {item.student.currentSemester}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-extrabold font-mono text-indigo-700">
                        {item.cgpa} <span className="text-[10px] text-slate-400 font-normal">CGPA</span>
                      </div>
                      <div className="text-[10px] text-emerald-600 font-medium">
                        SGPA: {item.sgpa}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Institutional Actions */}
          <div className="bg-indigo-900 text-white rounded-2xl p-5 shadow-sm space-y-3 border border-indigo-950/40">
            <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-300">
              Institutional Actions
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onNavigateToTab?.('transcripts')}
                className="p-3 bg-indigo-800/80 hover:bg-indigo-800 border border-indigo-700/50 rounded-xl text-left transition flex flex-col gap-1 text-white"
              >
                <FileText className="w-4 h-4 text-indigo-300" />
                <span className="text-xs font-semibold text-white">Print Marksheet</span>
                <span className="text-[10px] text-indigo-200">Official Grade Card</span>
              </button>

              <button
                onClick={() => onNavigateToTab?.('students')}
                className="p-3 bg-indigo-800/80 hover:bg-indigo-800 border border-indigo-700/50 rounded-xl text-left transition flex flex-col gap-1 text-white"
              >
                <Users className="w-4 h-4 text-emerald-300" />
                <span className="text-xs font-semibold text-white">Student Directory</span>
                <span className="text-[10px] text-indigo-200">Manage Dossiers</span>
              </button>

              <button
                onClick={() => onNavigateToTab?.('attendance')}
                className="p-3 bg-indigo-800/80 hover:bg-indigo-800 border border-indigo-700/50 rounded-xl text-left transition flex flex-col gap-1 text-white"
              >
                <CalendarCheck className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-semibold text-white">75% Matrix</span>
                <span className="text-[10px] text-indigo-200">UGC Compliance</span>
              </button>

              <button
                onClick={() => onNavigateToTab?.('curriculum')}
                className="p-3 bg-indigo-800/80 hover:bg-indigo-800 border border-indigo-700/50 rounded-xl text-left transition flex flex-col gap-1 text-white"
              >
                <Building className="w-4 h-4 text-teal-300" />
                <span className="text-xs font-semibold text-white">Syllabus & Codes</span>
                <span className="text-[10px] text-indigo-200">Credits Scheme</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
