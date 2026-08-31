import React, { useState, useMemo } from 'react';
import {
  CalendarCheck,
  CheckCircle,
  XCircle,
  Clock,
  Send,
  AlertTriangle,
  FileSpreadsheet,
  CheckSquare,
  Sparkles,
  Users,
  ShieldAlert,
  ArrowRight,
  Printer,
  ChevronDown,
} from 'lucide-react';
import { useCollege } from '../context/CollegeContext';
import { AttendanceStatus } from '../types';

interface AttendanceRegisterViewProps {
  onOpenDefaulterModal: () => void;
  onSelectStudent: (studentId: string) => void;
}

export const AttendanceRegisterView: React.FC<AttendanceRegisterViewProps> = ({
  onOpenDefaulterModal,
  onSelectStudent,
}) => {
  const {
    departments,
    students,
    subjects,
    markDailyAttendance,
    getStudentAttendanceSummaries,
    getDefaulterStudents,
  } = useCollege();

  const [activeMode, setActiveMode] = useState<'daily' | 'matrix' | 'defaulters'>('daily');

  // Daily Register state
  const [selectedDept, setSelectedDept] = useState(departments[0] || 'Computer Science & Engineering');
  const [selectedSemester, setSelectedSemester] = useState(5);
  const [selectedSection, setSelectedSection] = useState<'A' | 'B' | 'C'>('A');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedPeriod, setSelectedPeriod] = useState<number>(1);
  const [selectedSubjectCode, setSelectedSubjectCode] = useState('');
  const [markedRecords, setMarkedRecords] = useState<Record<string, AttendanceStatus>>({});
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Available subjects for department and semester
  const availableSubjects = useMemo(() => {
    return subjects.filter((s) => s.department === selectedDept && s.semester === selectedSemester);
  }, [subjects, selectedDept, selectedSemester]);

  // Set default subject
  React.useEffect(() => {
    if (availableSubjects.length > 0) {
      if (!selectedSubjectCode || !availableSubjects.some((s) => s.code === selectedSubjectCode)) {
        setSelectedSubjectCode(availableSubjects[0].code);
      }
    } else {
      setSelectedSubjectCode('');
    }
  }, [availableSubjects, selectedSubjectCode]);

  // Filter students for daily register
  const cohortStudents = useMemo(() => {
    return students.filter(
      (s) =>
        s.department === selectedDept &&
        s.currentSemester === selectedSemester &&
        s.section === selectedSection
    );
  }, [students, selectedDept, selectedSemester, selectedSection]);

  // Initialize marked records default to 'Present' for new period
  React.useEffect(() => {
    const map: Record<string, AttendanceStatus> = {};
    cohortStudents.forEach((st) => {
      map[st.id] = 'Present';
    });
    setMarkedRecords(map);
  }, [cohortStudents, selectedPeriod, selectedDate, selectedSubjectCode]);

  const handleToggleStatus = (studentId: string, status: AttendanceStatus) => {
    setMarkedRecords((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleMarkAll = (status: AttendanceStatus) => {
    const map: Record<string, AttendanceStatus> = {};
    cohortStudents.forEach((st) => {
      map[st.id] = status;
    });
    setMarkedRecords(map);
  };

  const handleSubmitAttendance = () => {
    if (!selectedSubjectCode || cohortStudents.length === 0) return;

    const records = cohortStudents.map((st) => ({
      studentId: st.id,
      status: markedRecords[st.id] || 'Present',
    }));

    markDailyAttendance(selectedSubjectCode, selectedDate, records);
    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 3500);
  };

  // Quick stats for today's active period marking
  const presentCount = Object.values(markedRecords).filter((s) => s === 'Present').length;
  const absentCount = Object.values(markedRecords).filter((s) => s === 'Absent').length;
  const odCount = Object.values(markedRecords).filter((s) => s === 'OnDuty').length;
  const medCount = Object.values(markedRecords).filter((s) => s === 'Medical').length;

  const defaulters = getDefaulterStudents(75);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Attendance Register & 75% UGC Compliance Engine
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              Statutory 75% Rule
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Hourly period roll call, On-Duty (OD) regularizations, and AICTE/UGC attendance shortage tracking
          </p>
        </div>

        {/* View Mode Navigation Pills */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setActiveMode('daily')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeMode === 'daily'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Daily Roll Call</span>
          </button>
          <button
            onClick={() => setActiveMode('matrix')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeMode === 'matrix'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>75% Master Matrix</span>
          </button>
          <button
            onClick={() => setActiveMode('defaulters')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeMode === 'defaulters'
                ? 'bg-white text-rose-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Defaulters ({defaulters.length})</span>
          </button>
        </div>
      </div>

      {/* MODE 1: DAILY PERIOD ROLL CALL */}
      {activeMode === 'daily' && (
        <div className="space-y-6">
          {submitSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold text-xs">Period Attendance Recorded Successfully!</p>
                  <p className="text-[11px] text-emerald-700">
                    Attendance statistics and 75% threshold compliance percentages updated in real-time.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Daily Period Config Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-slate-500 text-[11px] font-semibold mb-1">Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-500 text-[11px] font-semibold mb-1">Department</label>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium outline-none"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[11px] font-semibold mb-1">Semester</label>
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Sem {s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[11px] font-semibold mb-1">Section</label>
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold outline-none"
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[11px] font-semibold mb-1">Hour / Period</label>
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-bold outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                    <option key={p} value={p}>Period {p} (09:{p * 50 - 50 < 10 ? '0' : ''}{p * 50 - 50})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[11px] font-semibold mb-1">Subject</label>
                <select
                  value={selectedSubjectCode}
                  onChange={(e) => setSelectedSubjectCode(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-bold outline-none"
                >
                  {availableSubjects.map((sub) => (
                    <option key={sub.code} value={sub.code}>
                      {sub.code} ({sub.credits} cr)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Bulk Actions & Current Period Tally */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 text-xs font-semibold">Bulk Actions:</span>
                <button
                  type="button"
                  onClick={() => handleMarkAll('Present')}
                  className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg font-semibold border border-emerald-200 transition"
                >
                  Mark All Present
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkAll('Absent')}
                  className="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg font-semibold border border-rose-200 transition"
                >
                  Mark All Absent
                </button>
              </div>

              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  Present: {presentCount}
                </span>
                <span className="text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded">
                  Absent: {absentCount}
                </span>
                <span className="text-indigo-700 font-bold bg-indigo-50 px-2 py-0.5 rounded">
                  On-Duty: {odCount}
                </span>
                <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded">
                  Medical: {medCount}
                </span>
              </div>
            </div>
          </div>

          {/* Student Daily Marking Grid */}
          {cohortStudents.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h4 className="font-bold text-slate-800">No Students in this Section</h4>
              <p className="text-xs text-slate-400 mt-1">
                No students enrolled in {selectedDept} - Sem {selectedSemester} (Sec {selectedSection}).
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                    Roll Call Register ({cohortStudents.length} Students)
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    Click status pill to toggle Present / Absent / On Duty / Medical Leave
                  </span>
                </div>

                <button
                  onClick={handleSubmitAttendance}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
                >
                  <CheckSquare className="w-4 h-4" />
                  <span>Submit Roll Call (Period {selectedPeriod})</span>
                </button>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                {cohortStudents.map((student) => {
                  const currentStatus = markedRecords[student.id] || 'Present';
                  const attSummaries = getStudentAttendanceSummaries(student.id, selectedSemester);
                  const subSummary = attSummaries.find((a) => a.subjectCode === selectedSubjectCode);
                  const isSafe = (subSummary?.effectivePercentage || 100) >= 75;

                  return (
                    <div
                      key={student.id}
                      className="p-4 hover:bg-slate-50/60 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 font-mono font-bold text-xs flex items-center justify-center">
                          {student.rollNo.slice(-3)}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{student.name}</span>
                            <span className="text-slate-400 font-mono text-[11px]">({student.usn})</span>
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>Subject Attendance so far:</span>
                            <span
                              className={`font-mono font-bold ${
                                isSafe ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              {subSummary ? `${subSummary.effectivePercentage}% (${subSummary.attended}/${subSummary.totalHeld})` : 'N/A'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Status Selector Pills */}
                      <div className="flex items-center gap-1.5 self-start sm:self-center">
                        {(['Present', 'Absent', 'OnDuty', 'Medical'] as AttendanceStatus[]).map((status) => {
                          const isSelected = currentStatus === status;
                          let activeClass = '';

                          if (status === 'Present') {
                            activeClass = isSelected
                              ? 'bg-emerald-600 text-white font-bold shadow-xs'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100';
                          } else if (status === 'Absent') {
                            activeClass = isSelected
                              ? 'bg-rose-600 text-white font-bold shadow-xs'
                              : 'bg-rose-50 text-rose-700 hover:bg-rose-100';
                          } else if (status === 'OnDuty') {
                            activeClass = isSelected
                              ? 'bg-indigo-600 text-white font-bold shadow-xs'
                              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100';
                          } else if (status === 'Medical') {
                            activeClass = isSelected
                              ? 'bg-amber-600 text-white font-bold shadow-xs'
                              : 'bg-amber-50 text-amber-700 hover:bg-amber-100';
                          }

                          return (
                            <button
                              key={status}
                              type="button"
                              onClick={() => handleToggleStatus(student.id, status)}
                              className={`px-3 py-1.5 rounded-lg text-xs transition font-medium ${activeClass}`}
                            >
                              {status === 'OnDuty' ? 'OD (On Duty)' : status}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
                <button
                  onClick={handleSubmitAttendance}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
                >
                  <CheckSquare className="w-4 h-4" />
                  <span>Submit Roll Call (Period {selectedPeriod})</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: 75% UGC COMPLIANCE MASTER MATRIX */}
      {activeMode === 'matrix' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div>
                <label className="block text-slate-500 text-[10px] font-semibold mb-1">Department</label>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium outline-none"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] font-semibold mb-1">Semester</label>
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(Number(e.target.value))}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Sem {s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> ≥75% (Eligible)
              </span>
              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> 65-74.9% (Condonation)
              </span>
              <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> &lt;65% (Barred)
              </span>
            </div>
          </div>

          {/* Spreadsheet Matrix */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-slate-700 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="p-3.5 sticky left-0 bg-slate-50 z-10">Student</th>
                    <th className="p-3.5">Roll No</th>
                    {availableSubjects.map((sub) => (
                      <th key={sub.code} className="p-3.5 text-center">
                        <span className="font-mono">{sub.code}</span>
                        <span className="block text-[9px] text-slate-400 font-normal truncate max-w-[100px]">
                          {sub.name}
                        </span>
                      </th>
                    ))}
                    <th className="p-3.5 text-center bg-indigo-50/50 text-indigo-900">Aggregate %</th>
                    <th className="p-3.5 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
                  {students
                    .filter((s) => s.department === selectedDept && s.currentSemester === selectedSemester)
                    .map((student) => {
                      const attSummaries = getStudentAttendanceSummaries(student.id, selectedSemester);
                      let totalHeld = 0;
                      let totalAtt = 0;

                      attSummaries.forEach((a) => {
                        totalHeld += a.totalHeld;
                        totalAtt += a.attended + a.onDuty;
                      });

                      const aggregate = totalHeld > 0 ? Number(((totalAtt / totalHeld) * 100).toFixed(1)) : 100;
                      const isAggSafe = aggregate >= 75;
                      const isAggCond = aggregate >= 65 && aggregate < 75;

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/70 transition">
                          <td className="p-3.5 font-bold text-slate-900 sticky left-0 bg-white z-10">
                            <span
                              onClick={() => onSelectStudent(student.id)}
                              className="hover:text-indigo-600 cursor-pointer"
                            >
                              {student.name}
                            </span>
                          </td>
                          <td className="p-3.5 font-mono text-slate-600">{student.rollNo}</td>

                          {availableSubjects.map((sub) => {
                            const subAtt = attSummaries.find((a) => a.subjectCode === sub.code);
                            const perc = subAtt ? subAtt.effectivePercentage : 100;
                            const isSubSafe = perc >= 75;
                            const isSubCond = perc >= 65 && perc < 75;

                            return (
                              <td key={sub.code} className="p-3.5 text-center">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded font-mono font-bold text-xs ${
                                    isSubSafe
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : isSubCond
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-rose-50 text-rose-700 font-extrabold'
                                  }`}
                                  title={`${subAtt?.attended || 0} attended out of ${subAtt?.totalHeld || 0} classes`}
                                >
                                  {perc}%
                                </span>
                              </td>
                            );
                          })}

                          <td className="p-3.5 text-center font-mono font-extrabold text-sm bg-indigo-50/30">
                            <span
                              className={
                                isAggSafe
                                  ? 'text-emerald-700'
                                  : isAggCond
                                  ? 'text-amber-700'
                                  : 'text-rose-700'
                              }
                            >
                              {aggregate}%
                            </span>
                          </td>

                          <td className="p-3.5 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isAggSafe
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : isAggCond
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {isAggSafe ? 'Eligible' : isAggCond ? 'Condonation' : 'Barred'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: DEFAULTERS & WARNING CENTER */}
      {activeMode === 'defaulters' && (
        <div className="space-y-6">
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-rose-600 shrink-0" />
              <div>
                <h3 className="font-bold text-sm text-rose-900">
                  UGC Attendance Shortage Warning Hub
                </h3>
                <p className="text-xs text-rose-700">
                  Official intimation to Parents / Guardians regarding exam debarment risk
                </p>
              </div>
            </div>

            <button
              onClick={onOpenDefaulterModal}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>Generate Parental Intimation Notices</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {defaulters.map(({ student, overallAttendance, shortageSubjects }) => {
              const isCritical = overallAttendance < 65;
              return (
                <div
                  key={student.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4
                        onClick={() => onSelectStudent(student.id)}
                        className="font-bold text-sm text-slate-900 hover:text-indigo-600 cursor-pointer"
                      >
                        {student.name}
                      </h4>
                      <span className="text-xs text-slate-500 font-mono">
                        {student.rollNo} • USN: {student.usn}
                      </span>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                        isCritical
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {overallAttendance}%
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <div><strong>Department:</strong> {student.department} (Sem {student.currentSemester})</div>
                    <div><strong>Guardian:</strong> {student.fatherName} ({student.guardianPhone})</div>
                    <div><strong>Assigned Proctor:</strong> {student.mentorName}</div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-1">
                    <span className="text-[11px] font-bold text-slate-700 block">Shortfall Courses:</span>
                    {shortageSubjects.map((sub, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs text-rose-700 bg-rose-50/80 px-2 py-1 rounded"
                      >
                        <span>{sub.subject.code}: {sub.subject.name}</span>
                        <span className="font-mono font-bold">
                          {sub.percentage}% (Need {sub.classesNeeded} classes)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
