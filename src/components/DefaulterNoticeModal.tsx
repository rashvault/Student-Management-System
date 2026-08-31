import React, { useState } from 'react';
import {
  X,
  ShieldAlert,
  Send,
  Printer,
  Copy,
  Check,
  Phone,
  Mail,
  AlertTriangle,
} from 'lucide-react';
import { useCollege } from '../context/CollegeContext';

interface DefaulterNoticeModalProps {
  onClose: () => void;
}

export const DefaulterNoticeModal: React.FC<DefaulterNoticeModalProps> = ({ onClose }) => {
  const { getDefaulterStudents } = useCollege();
  const defaulters = getDefaulterStudents(75);

  const [selectedStudentIndex, setSelectedStudentIndex] = useState(0);
  const [copiedSms, setCopiedSms] = useState(false);

  const currentDefaulter = defaulters[selectedStudentIndex];

  if (!currentDefaulter) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-lg w-full p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Attendance Defaulters!</h3>
          <p className="text-xs text-slate-500">
            All students are currently maintaining attendance compliance above the 75% UGC benchmark.
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold"
          >
            Close Window
          </button>
        </div>
      </div>
    );
  }

  const { student, overallAttendance, shortageSubjects } = currentDefaulter;
  const isCritical = overallAttendance < 65;

  const smsText = `VITAS ACADEMIC ALERT: Dear Parent, your ward ${student.name} (Roll: ${student.rollNo}, USN: ${student.usn}) has recorded an aggregate attendance of ${overallAttendance}% in Sem ${student.currentSemester}, which is below the mandatory 75% UGC threshold. Exam hall ticket may be withheld. Please meet HOD/Proctor immediately. - Principal VITAS.`;

  const handleCopySms = () => {
    navigator.clipboard.writeText(smsText);
    setCopiedSms(true);
    setTimeout(() => setCopiedSms(false), 3000);
  };

  const handlePrintNotice = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-5 bg-rose-900 text-white flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-800 flex items-center justify-center text-rose-200">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">Parental Intimation & Shortage Notice Generator</h3>
              <p className="text-xs text-rose-200">
                {defaulters.length} students currently below mandatory 75% UGC / Board threshold
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-rose-300 hover:text-white rounded-xl hover:bg-rose-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Main Layout */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left: Defaulters List Selector */}
          <div className="w-full md:w-80 bg-slate-50 border-r border-slate-200 p-4 overflow-y-auto no-print space-y-2 max-h-60 md:max-h-none">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
              Defaulter Cohort ({defaulters.length})
            </span>

            {defaulters.map((item, idx) => {
              const isSelected = idx === selectedStudentIndex;
              const isCrit = item.overallAttendance < 65;

              return (
                <button
                  key={item.student.id}
                  onClick={() => setSelectedStudentIndex(idx)}
                  className={`w-full text-left p-3 rounded-xl transition border text-xs flex items-center justify-between ${
                    isSelected
                      ? 'bg-white border-rose-400 shadow-xs text-slate-900 font-bold'
                      : 'bg-white/60 border-slate-200 text-slate-700 hover:bg-white'
                  }`}
                >
                  <div>
                    <p className="font-bold">{item.student.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {item.student.rollNo} • Sem {item.student.currentSemester}
                    </p>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded font-mono font-bold text-xs ${
                      isCrit ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.overallAttendance}%
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Official Notice & SMS Dispatch Panel */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs text-slate-800">
            {/* Quick Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 no-print">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Parent Phone:</span>
                <span className="font-mono font-bold text-indigo-700">{student.guardianPhone}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopySms}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold transition flex items-center gap-1 text-xs"
                >
                  {copiedSms ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSms ? 'SMS Copied!' : 'Copy Parent SMS'}</span>
                </button>
                <button
                  onClick={handlePrintNotice}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold shadow-xs transition flex items-center gap-1 text-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Formal Notice</span>
                </button>
              </div>
            </div>

            {/* Official Letter Paper Preview */}
            <div className="border border-slate-300 rounded-xl p-6 bg-white space-y-4 print:border-none print:p-0">
              {/* College Header */}
              <div className="text-center border-b border-slate-300 pb-3 space-y-0.5">
                <h4 className="font-serif font-bold text-base uppercase text-slate-900">
                  Vidyapeeth Institute of Technology & Advanced Studies
                </h4>
                <p className="text-[10px] text-slate-600 uppercase">
                  Office of the Dean (Academic Affairs) & Proctorial Board
                </p>
                <p className="text-[10px] font-mono text-slate-500">
                  Ref: VITAS/DEAN-ACAD/ATTN-NOTICE/2024/{student.rollNo}
                </p>
              </div>

              {/* Notice Metadata */}
              <div className="flex justify-between text-xs">
                <div>
                  <p><strong>To:</strong></p>
                  <p className="font-semibold">{student.fatherName || 'Parent / Guardian of ' + student.name}</p>
                  <p className="text-slate-600">{student.address.street}, {student.address.city}, {student.address.state} - {student.address.pincode}</p>
                  <p className="font-mono text-[11px] text-slate-600">Contact: {student.guardianPhone}</p>
                </div>
                <div className="text-right">
                  <p><strong>Date:</strong> {new Date().toLocaleDateString('en-IN')}</p>
                  <p className="font-semibold text-rose-700">STATUS: {isCritical ? 'CRITICAL SHORTAGE' : 'WARNING NOTICE'}</p>
                </div>
              </div>

              {/* Subject */}
              <div className="p-2 bg-slate-100 rounded font-bold text-xs">
                SUBJECT: STATUTORY NOTICE REGARDING SHORTAGE OF ATTENDANCE IN SEMESTER {student.currentSemester}
              </div>

              {/* Body */}
              <p className="leading-relaxed">
                Dear Parent / Guardian,
                <br />
                This is to formally bring to your attention that your ward, <strong>{student.name}</strong> (Roll No: <code className="font-bold">{student.rollNo}</code>, USN: <code className="font-bold">{student.usn}</code>), enrolled in <strong>{student.department}</strong>, has secured an aggregate attendance of only <strong className="text-rose-700 font-mono text-sm">{overallAttendance}%</strong> as of date.
              </p>

              {/* Shortage Subject List */}
              <div className="space-y-1">
                <span className="font-bold text-[11px] uppercase tracking-wider text-slate-700">
                  Course-Wise Attendance Deficit Breakdown:
                </span>
                <table className="w-full text-left border border-slate-200 rounded">
                  <thead className="bg-slate-100 text-[10px] font-bold">
                    <tr>
                      <th className="p-2">Course Code</th>
                      <th className="p-2">Course Name</th>
                      <th className="p-2 text-center">Attendance %</th>
                      <th className="p-2 text-center">Compulsory Classes to Attend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {shortageSubjects.map((s, i) => (
                      <tr key={i}>
                        <td className="p-2 font-mono font-bold">{s.subject.code}</td>
                        <td className="p-2">{s.subject.name}</td>
                        <td className="p-2 text-center font-mono font-bold text-rose-700">{s.percentage}%</td>
                        <td className="p-2 text-center font-semibold text-indigo-700">{s.classesNeeded} more periods</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="leading-relaxed text-slate-700 text-[11px]">
                As per the mandatory regulations of the University Grants Commission (UGC) and Academic Council Section 14(b), a minimum of <strong>75% attendance</strong> is compulsory in every subject to appear for the Semester End Examinations. If the attendance is not regularized, the student will be <strong>DEBARRED</strong> from the upcoming examinations.
              </p>

              {/* Signature Blocks */}
              <div className="pt-6 flex justify-between text-center text-xs text-slate-800">
                <div>
                  <div className="w-28 border-b border-slate-400 mb-1" />
                  <p className="font-bold">{student.mentorName}</p>
                  <p className="text-[10px] text-slate-500">Faculty Advisor / Proctor</p>
                </div>
                <div>
                  <div className="w-28 border-b border-slate-400 mb-1" />
                  <p className="font-bold">Head of Department</p>
                  <p className="text-[10px] text-slate-500">{student.department.split('&')[0]}</p>
                </div>
                <div>
                  <div className="w-28 border-b border-slate-400 mb-1" />
                  <p className="font-bold">Dean of Academics</p>
                  <p className="text-[10px] text-slate-500">VITAS Autonomous</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
