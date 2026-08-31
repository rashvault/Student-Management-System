import React, { useState } from 'react';
import {
  Printer,
  Award,
  GraduationCap,
  Download,
  Building,
  CheckCircle2,
  QrCode,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { useCollege } from '../context/CollegeContext';
import { cgpaToPercentage, getGradeClassification } from '../utils/academicCalculations';

interface OfficialMarksheetViewProps {
  initialStudentId?: string | null;
}

export const OfficialMarksheetView: React.FC<OfficialMarksheetViewProps> = ({
  initialStudentId,
}) => {
  const { students, getStudentFullReport, subjects } = useCollege();
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    initialStudentId || (students[0] ? students[0].id : '')
  );

  React.useEffect(() => {
    if (initialStudentId) {
      setSelectedStudentId(initialStudentId);
    }
  }, [initialStudentId]);

  const report = getStudentFullReport(selectedStudentId);

  const handlePrint = () => {
    window.print();
  };

  if (!report) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
        <GraduationCap className="w-10 h-10 text-slate-300 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-800">Select a Student</h3>
        <p className="text-xs text-slate-400 mt-1">
          Choose a student from the directory to generate an official autonomous college marksheet.
        </p>
      </div>
    );
  }

  const { student, currentCgpa, totalCreditsEarned, semesters, currentMarks } = report;
  const currentSemRecord = semesters.find((s) => s.semester === student.currentSemester);
  const currentSgpa = currentSemRecord?.sgpa || 0;
  const classification = getGradeClassification(currentCgpa);
  const equivalentPercentage = cgpaToPercentage(currentCgpa);

  // Compute total credit points for current semester
  let currentCreditPoints = 0;
  let totalSemCredits = 0;
  currentMarks.forEach((m) => {
    const sub = subjects.find((s) => s.code === m.subjectCode);
    const cr = sub ? sub.credits : 3;
    totalSemCredits += cr;
    currentCreditPoints += cr * m.gradePoint;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Toolbar (Hidden when printing) */}
      <div className="no-print bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Official Autonomous Grade Card</h2>
            <p className="text-xs text-slate-500">
              Indian UGC / AICTE standard transcript layout with SGPA, CGPA, and Credit Points
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Student Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold">Student:</span>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold outline-none"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.rollNo} / {s.usn})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print Official Marksheet (PDF)</span>
          </button>
        </div>
      </div>

      {/* Official Marksheet Paper Canvas (Print-ready standard A4 ratio layout) */}
      <div className="bg-white border-2 border-slate-300 rounded-2xl p-8 max-w-4xl mx-auto shadow-md text-slate-900 space-y-6 relative print:border-none print:shadow-none print:p-0 print:m-0">
        {/* Security Watermark Background */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
          <GraduationCap className="w-96 h-96 text-slate-900" />
        </div>

        {/* College Header */}
        <div className="border-b-2 border-slate-800 pb-4 text-center space-y-1 relative">
          <div className="flex items-center justify-center gap-4">
            <div className="w-14 h-14 rounded-full border-2 border-slate-900 flex items-center justify-center font-serif font-black text-xl text-slate-900">
              VIT
            </div>
            <div className="space-y-0.5">
              <h1 className="font-serif font-extrabold text-xl sm:text-2xl tracking-wide uppercase text-slate-950">
                Vidyapeeth Institute of Technology & Advanced Studies
              </h1>
              <p className="text-[11px] font-medium text-slate-700 tracking-wider">
                (An Autonomous Institution Affiliated to State Technological Board • Approved by AICTE & UGC, New Delhi)
              </p>
              <p className="text-[10px] text-slate-500 font-serif italic">
                Accredited with 'A++' Grade by NAAC • ISO 9001:2015 Certified Campus
              </p>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-800">
            <span>OFFICIAL GRADE CARD / STATEMENT OF MARKS</span>
            <span>ACADEMIC YEAR: 2024-2025</span>
          </div>
        </div>

        {/* Student Information Grid */}
        <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <span className="text-slate-500 text-[10px] font-semibold uppercase">Candidate's Name</span>
              <p className="font-bold text-slate-900 text-sm mt-0.5">{student.name}</p>
            </div>

            <div>
              <span className="text-slate-500 text-[10px] font-semibold uppercase">University Seat No (USN)</span>
              <p className="font-mono font-bold text-indigo-900 text-sm mt-0.5">{student.usn}</p>
            </div>

            <div>
              <span className="text-slate-500 text-[10px] font-semibold uppercase">College Roll Number</span>
              <p className="font-mono font-bold text-slate-900 text-sm mt-0.5">{student.rollNo}</p>
            </div>

            <div>
              <span className="text-slate-500 text-[10px] font-semibold uppercase">Degree & Branch</span>
              <p className="font-bold text-slate-900 text-xs mt-0.5">
                {student.degree} - {student.department.split('&')[0]}
              </p>
            </div>

            <div>
              <span className="text-slate-500 text-[10px] font-semibold uppercase">Semester / Section</span>
              <p className="font-bold text-slate-900 mt-0.5">
                Semester {student.currentSemester} (Section '{student.section}')
              </p>
            </div>

            <div>
              <span className="text-slate-500 text-[10px] font-semibold uppercase">Admission Batch</span>
              <p className="font-medium text-slate-800 mt-0.5">{student.batch}</p>
            </div>

            <div>
              <span className="text-slate-500 text-[10px] font-semibold uppercase">Category / Quota</span>
              <p className="font-medium text-slate-800 mt-0.5">
                {student.category} ({student.quota.split('/')[0]})
              </p>
            </div>

            <div>
              <span className="text-slate-500 text-[10px] font-semibold uppercase">Month & Year of Exam</span>
              <p className="font-bold text-slate-900 mt-0.5">NOVEMBER / DECEMBER 2024</p>
            </div>
          </div>
        </div>

        {/* Subject-Wise Marks & Grades Table */}
        <div className="border border-slate-300 rounded-xl overflow-hidden shadow-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-100 text-slate-900 font-bold uppercase text-[11px] border-b border-slate-300">
              <tr>
                <th className="p-3 border-r border-slate-300 w-12 text-center">Sl.</th>
                <th className="p-3 border-r border-slate-300 w-24">Course Code</th>
                <th className="p-3 border-r border-slate-300">Course Title</th>
                <th className="p-3 border-r border-slate-300 text-center w-16">Credits (C)</th>
                <th className="p-3 border-r border-slate-300 text-center w-16">CIE Marks</th>
                <th className="p-3 border-r border-slate-300 text-center w-16">SEE Marks</th>
                <th className="p-3 border-r border-slate-300 text-center w-16">Total (100)</th>
                <th className="p-3 border-r border-slate-300 text-center w-16">Letter Grade</th>
                <th className="p-3 border-r border-slate-300 text-center w-16">Grade Point (G)</th>
                <th className="p-3 text-center w-20">Credit Points (C × G)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono text-slate-800">
              {currentMarks.map((m, idx) => {
                const sub = subjects.find((s) => s.code === m.subjectCode);
                const credits = sub ? sub.credits : 3;
                const creditPoints = credits * m.gradePoint;

                return (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="p-2.5 text-center border-r border-slate-200">{idx + 1}</td>
                    <td className="p-2.5 font-bold text-slate-900 border-r border-slate-200">{m.subjectCode}</td>
                    <td className="p-2.5 font-sans font-medium text-slate-900 border-r border-slate-200">
                      {sub?.name || m.subjectCode}
                    </td>
                    <td className="p-2.5 text-center font-bold border-r border-slate-200">{credits}</td>
                    <td className="p-2.5 text-center border-r border-slate-200">{m.internalTotal}</td>
                    <td className="p-2.5 text-center border-r border-slate-200">{m.seeMarks}</td>
                    <td className="p-2.5 text-center font-bold text-slate-950 border-r border-slate-200">{m.totalMarks}</td>
                    <td className="p-2.5 text-center font-black text-slate-950 border-r border-slate-200">{m.letterGrade}</td>
                    <td className="p-2.5 text-center font-bold border-r border-slate-200">{m.gradePoint}</td>
                    <td className="p-2.5 text-center font-bold text-slate-950">{creditPoints.toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
            {/* Total Row */}
            <tfoot className="bg-slate-50 font-bold border-t-2 border-slate-300 text-slate-900">
              <tr>
                <td colSpan={3} className="p-2.5 text-right uppercase border-r border-slate-300 font-sans">
                  Total Semester Credits & Points:
                </td>
                <td className="p-2.5 text-center font-mono border-r border-slate-300">{totalSemCredits}</td>
                <td colSpan={5} className="border-r border-slate-300"></td>
                <td className="p-2.5 text-center font-mono text-indigo-900">{currentCreditPoints.toFixed(1)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Academic Performance Summary Box */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-300 rounded-xl p-4 text-center">
          <div className="p-2 bg-white rounded-lg border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Semester SGPA</span>
            <span className="text-xl font-extrabold text-slate-900 font-mono">{currentSgpa.toFixed(2)}</span>
          </div>

          <div className="p-2 bg-white rounded-lg border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Cumulative CGPA</span>
            <span className="text-xl font-extrabold text-indigo-700 font-mono">{currentCgpa.toFixed(2)}</span>
          </div>

          <div className="p-2 bg-white rounded-lg border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Total Credits Earned</span>
            <span className="text-xl font-extrabold text-emerald-700 font-mono">{totalCreditsEarned} / 160</span>
          </div>

          <div className="p-2 bg-white rounded-lg border border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Result Classification</span>
            <span className="text-xs font-bold text-slate-900 block mt-1">{classification}</span>
          </div>
        </div>

        {/* Security QR & Signatures Footer */}
        <div className="pt-8 flex items-end justify-between border-t border-slate-300 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 border-2 border-slate-400 rounded-lg p-1 bg-white flex flex-col items-center justify-center text-slate-600">
              <QrCode className="w-10 h-10" />
              <span className="text-[7px] font-mono mt-0.5">VERIFIED</span>
            </div>
            <div className="text-[10px] text-slate-500 space-y-0.5">
              <p>Security Reference: VITAS/COE/2024/SE{student.currentSemester}-{student.rollNo}</p>
              <p>Generated On: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
              <p className="italic">This is a system generated authenticated transcript.</p>
            </div>
          </div>

          <div className="flex items-center gap-12 text-center text-xs text-slate-700">
            <div>
              <div className="w-32 border-b border-slate-400 mb-1" />
              <span className="font-bold">Faculty Advisor</span>
            </div>

            <div>
              <div className="w-32 border-b border-slate-400 mb-1" />
              <span className="font-bold">Dean of Academics</span>
            </div>

            <div>
              <div className="w-36 border-b border-slate-400 mb-1" />
              <span className="font-extrabold text-slate-900">Controller of Examinations</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
