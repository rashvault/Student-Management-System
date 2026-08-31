import React, { useState } from 'react';
import {
  X,
  GraduationCap,
  CalendarCheck,
  User,
  Award,
  Phone,
  Mail,
  MapPin,
  Home,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Printer,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useCollege } from '../context/CollegeContext';
import { cgpaToPercentage, getGradeClassification } from '../utils/academicCalculations';

interface StudentDossierModalProps {
  studentId: string | null;
  onClose: () => void;
  onOpenMarksheet: (studentId: string) => void;
  onEditStudent: (studentId: string) => void;
}

export const StudentDossierModal: React.FC<StudentDossierModalProps> = ({
  studentId,
  onClose,
  onOpenMarksheet,
  onEditStudent,
}) => {
  const { getStudentFullReport, subjects } = useCollege();
  const [activeTab, setActiveTab] = useState<'academics' | 'attendance' | 'personal'>('academics');

  if (!studentId) return null;

  const report = getStudentFullReport(studentId);
  if (!report) return null;

  const { student, currentCgpa, totalCreditsEarned, overallAttendancePercentage, semesters, currentMarks, currentAttendance } = report;
  const isAttendanceSafe = overallAttendancePercentage >= 75;
  const isCondonation = overallAttendancePercentage >= 65 && overallAttendancePercentage < 75;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Top Student Banner Header */}
        <div className="p-6 bg-indigo-900 text-white relative border-b border-indigo-800">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl text-indigo-300 hover:text-white hover:bg-indigo-800 transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-blue-600 flex items-center justify-center font-extrabold text-xl text-white shadow-lg shrink-0">
                {student.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-xl font-bold tracking-tight text-white">{student.name}</h3>
                  <span className="px-2 py-0.5 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 rounded font-mono text-xs font-semibold">
                    Roll: {student.rollNo}
                  </span>
                  <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 text-slate-300 rounded font-mono text-xs font-semibold">
                    USN: {student.usn}
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded text-[11px] font-semibold">
                    {student.status}
                  </span>
                </div>

                <p className="text-xs text-slate-300 flex flex-wrap items-center gap-2">
                  <span>{student.degree} in {student.department}</span>
                  <span>•</span>
                  <span className="font-semibold text-amber-300">Semester {student.currentSemester} (Section {student.section})</span>
                  <span>•</span>
                  <span>Batch {student.batch}</span>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 self-start sm:self-center">
              <button
                onClick={() => onOpenMarksheet(student.id)}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow transition flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Official Grade Card</span>
              </button>
              <button
                onClick={() => onEditStudent(student.id)}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition"
              >
                Edit Profile
              </button>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-800">
            <div>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Cumulative CGPA</span>
              <div className="text-xl font-extrabold text-white font-mono flex items-baseline gap-1">
                {currentCgpa} <span className="text-xs font-normal text-slate-400">/ 10.0</span>
              </div>
              <span className="text-[10px] text-indigo-300 font-medium">≈ {cgpaToPercentage(currentCgpa)}% Marks</span>
            </div>

            <div>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">UGC Attendance</span>
              <div
                className={`text-xl font-extrabold font-mono ${
                  isAttendanceSafe ? 'text-emerald-400' : isCondonation ? 'text-amber-400' : 'text-rose-400'
                }`}
              >
                {overallAttendancePercentage}%
              </div>
              <span className="text-[10px] text-slate-400">
                {isAttendanceSafe ? 'Eligible for Exam' : isCondonation ? 'Condonation Required' : 'Exam Barred (<65%)'}
              </span>
            </div>

            <div>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Total Credits Earned</span>
              <div className="text-xl font-extrabold text-white font-mono">
                {totalCreditsEarned} <span className="text-xs font-normal text-slate-400">/ 160</span>
              </div>
              <span className="text-[10px] text-slate-400">Degree Progress</span>
            </div>

            <div>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Quota / Category</span>
              <div className="text-xs font-bold text-slate-200 mt-1 truncate">
                {student.quota.split('/')[0]}
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Category: {student.category}</span>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-1 mt-4 -mb-6 border-t border-slate-800/80 pt-1">
            {[
              { id: 'academics', label: 'Academic Performance & Marks', icon: GraduationCap },
              { id: 'attendance', label: 'Attendance & 75% Compliance', icon: CalendarCheck },
              { id: 'personal', label: 'Personal & Guardian Dossier', icon: User },
            ].map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition border-t-2 ${
                    isActive
                      ? 'bg-white text-slate-900 border-indigo-500 shadow-sm'
                      : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Body Content */}
        <div className="p-6 overflow-y-auto flex-1 text-xs space-y-6">
          {/* TAB 1: ACADEMIC PERFORMANCE */}
          {activeTab === 'academics' && (
            <div className="space-y-6">
              {/* Classification Banner */}
              <div className="p-4 bg-indigo-50/80 border border-indigo-100 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    Graduation Classification
                  </span>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {getGradeClassification(currentCgpa)}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-medium">Board Equivalent Score</span>
                  <div className="text-base font-extrabold text-indigo-700 font-mono">
                    {cgpaToPercentage(currentCgpa)}%
                  </div>
                </div>
              </div>

              {/* Semester by Semester History Track */}
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-600" />
                  <span>Semester SGPA Progress Track (Sem 1 to {student.currentSemester})</span>
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {semesters.map((s) => (
                    <div
                      key={s.semester}
                      className={`p-3 rounded-xl border ${
                        s.semester === student.currentSemester
                          ? 'bg-indigo-50/60 border-indigo-300 shadow-xs'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between text-slate-500 text-[11px]">
                        <span className="font-bold">Semester {s.semester}</span>
                        {s.semester === student.currentSemester && (
                          <span className="px-1.5 py-0.2 bg-indigo-200 text-indigo-800 rounded font-bold text-[9px]">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="text-lg font-black text-slate-900 font-mono mt-1">
                        {s.sgpa.toFixed(2)} <span className="text-[10px] font-normal text-slate-400">SGPA</span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
                        <span>Credits: {s.creditsEarned}/{s.creditsRegistered}</span>
                        {s.hasBacklogs && <span className="text-rose-600 font-bold">Arrear</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Current Semester Subject-wise Marks Table */}
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  <span>Current Semester ({student.currentSemester}) Detailed Marks & 10-Point Letter Grades</span>
                </h4>

                <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-xs">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-100 text-slate-700 text-[11px] font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-3">Course Code & Title</th>
                        <th className="p-3 text-center">Type</th>
                        <th className="p-3 text-center">Credits</th>
                        <th className="p-3 text-center">CIE-1 (20)</th>
                        <th className="p-3 text-center">CIE-2 (20)</th>
                        <th className="p-3 text-center">Assign (10)</th>
                        <th className="p-3 text-center">SEE Exam</th>
                        <th className="p-3 text-center">Total (100)</th>
                        <th className="p-3 text-center">Grade</th>
                        <th className="p-3 text-center">Point</th>
                        <th className="p-3 text-center">Result</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800">
                      {currentMarks.map((m) => {
                        const sub = subjects.find((s) => s.code === m.subjectCode);
                        const isPass = m.result === 'Pass';
                        return (
                          <tr key={m.id} className="hover:bg-slate-50">
                            <td className="p-3">
                              <span className="font-mono font-bold text-indigo-700">{m.subjectCode}</span>
                              <div className="text-[11px] text-slate-600 font-medium">
                                {sub?.name || m.subjectCode}
                              </div>
                            </td>
                            <td className="p-3 text-center text-slate-500 font-mono text-[10px]">
                              {sub?.type || 'Theory'}
                            </td>
                            <td className="p-3 text-center font-bold font-mono">{sub?.credits || 3}</td>
                            <td className="p-3 text-center font-mono">{m.cie1}</td>
                            <td className="p-3 text-center font-mono">{m.cie2}</td>
                            <td className="p-3 text-center font-mono">{m.assignment}</td>
                            <td className="p-3 text-center font-mono font-semibold">{m.seeMarks}</td>
                            <td className="p-3 text-center font-mono font-bold text-slate-900">{m.totalMarks}</td>
                            <td className="p-3 text-center font-bold">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                  m.letterGrade === 'O' || m.letterGrade === 'A+'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : m.letterGrade === 'A' || m.letterGrade === 'B+'
                                    ? 'bg-blue-100 text-blue-800'
                                    : m.letterGrade === 'F'
                                    ? 'bg-rose-100 text-rose-800 font-extrabold'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {m.letterGrade}
                              </span>
                            </td>
                            <td className="p-3 text-center font-mono font-extrabold">{m.gradePoint}</td>
                            <td className="p-3 text-center">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isPass
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {m.result}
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

          {/* TAB 2: ATTENDANCE & 75% BUNK CALCULATOR */}
          {activeTab === 'attendance' && (
            <div className="space-y-6">
              {/* UGC 75% Rule Compliance Status */}
              <div
                className={`p-4 rounded-xl border flex items-center justify-between ${
                  isAttendanceSafe
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : isCondonation
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  {isAttendanceSafe ? (
                    <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />
                  )}
                  <div>
                    <h5 className="font-bold text-sm">
                      {isAttendanceSafe
                        ? 'Eligible for Semester Examination (Above 75% UGC Standard)'
                        : isCondonation
                        ? 'Condonation Zone (65% - 74.9%): Principal Approval & Fine Required'
                        : 'Critical Shortage Defaulter (<65%): Hall Ticket Withheld'}
                    </h5>
                    <p className="text-xs opacity-90">
                      Overall Semester Attendance: <strong className="font-mono text-sm">{overallAttendancePercentage}%</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Subject by Subject Attendance Table with Bunk Calculator */}
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3">
                  Subject-Wise Attendance Breakdown & 75% Threshold Calculator
                </h4>

                <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-xs">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-100 text-slate-700 text-[11px] font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-3">Course Code & Name</th>
                        <th className="p-3 text-center">Classes Held</th>
                        <th className="p-3 text-center">Attended</th>
                        <th className="p-3 text-center">On-Duty (OD)</th>
                        <th className="p-3 text-center">Effective %</th>
                        <th className="p-3 text-center">Compliance Status</th>
                        <th className="p-3 text-center">75% Bunk / Deficit Rule</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800">
                      {currentAttendance.map((att) => {
                        const sub = subjects.find((s) => s.code === att.subjectCode);
                        const isSubSafe = att.effectivePercentage >= 75;
                        const isSubCond = att.effectivePercentage >= 65 && att.effectivePercentage < 75;

                        return (
                          <tr key={att.subjectCode} className="hover:bg-slate-50">
                            <td className="p-3">
                              <span className="font-mono font-bold text-indigo-700">{att.subjectCode}</span>
                              <div className="text-[11px] text-slate-600">{sub?.name || att.subjectCode}</div>
                            </td>
                            <td className="p-3 text-center font-mono font-semibold">{att.totalHeld}</td>
                            <td className="p-3 text-center font-mono text-emerald-700 font-semibold">{att.attended}</td>
                            <td className="p-3 text-center font-mono text-indigo-600">{att.onDuty}</td>
                            <td className="p-3 text-center font-mono font-extrabold text-slate-900">
                              {att.effectivePercentage}%
                            </td>
                            <td className="p-3 text-center">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isSubSafe
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : isSubCond
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {att.status}
                              </span>
                            </td>
                            <td className="p-3 text-center text-[11px]">
                              {isSubSafe ? (
                                <span className="text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded">
                                  Can bunk <strong>{att.canBunk}</strong> classes
                                </span>
                              ) : (
                                <span className="text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded">
                                  Must attend <strong>{att.classesToAttend}</strong> classes
                                </span>
                              )}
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

          {/* TAB 3: PERSONAL & GUARDIAN DOSSIER */}
          {activeTab === 'personal' && (
            <div className="space-y-6">
              {/* Personal Details */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3 text-indigo-700">
                  Student Demographics & Medical
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <span className="text-slate-500 text-[11px]">Date of Birth</span>
                    <p className="font-semibold text-slate-800">{student.dob}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">Gender</span>
                    <p className="font-semibold text-slate-800">{student.gender}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">Blood Group</span>
                    <p className="font-bold text-rose-700 font-mono text-sm">{student.bloodGroup}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">Admission Year</span>
                    <p className="font-semibold text-slate-800">{student.admissionYear}</p>
                  </div>
                </div>
              </div>

              {/* Guardian & Emergency Contacts */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3 text-indigo-700">
                  Parent / Guardian Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <span className="text-slate-500 text-[11px]">Father / Primary Guardian</span>
                    <p className="font-semibold text-slate-800">{student.fatherName || 'Not recorded'}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">Mother Name</span>
                    <p className="font-semibold text-slate-800">{student.motherName || 'Not recorded'}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">Guardian Emergency Contact</span>
                    <p className="font-bold text-indigo-700 font-mono flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      <span>{student.guardianPhone}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Address & Hostel Residence */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3 text-indigo-700">
                  Residential & Campus Accommodation
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 text-[11px]">Permanent Address</span>
                    <p className="font-semibold text-slate-800 flex items-start gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>
                        {student.address.street}, {student.address.city}, {student.address.state} - {student.address.pincode}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">Residence Type</span>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {student.hostelStatus}
                      {student.roomNo && <span className="block text-xs font-normal text-slate-600">{student.roomNo}</span>}
                    </p>
                  </div>
                </div>
              </div>

              {/* Assigned Faculty Mentor */}
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex items-center justify-between">
                <div>
                  <span className="text-indigo-600 text-[11px] font-bold uppercase tracking-wider">
                    Assigned Faculty Advisor / Proctor
                  </span>
                  <h5 className="font-bold text-slate-900 text-sm mt-0.5">{student.mentorName}</h5>
                </div>
                <span className="px-3 py-1 bg-white border border-indigo-200 text-indigo-700 rounded-lg font-semibold text-xs shadow-xs">
                  Academic Counseling Active
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
