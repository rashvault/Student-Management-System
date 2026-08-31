import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Save,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Award,
  Users,
  Search,
  Filter,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { useCollege } from '../context/CollegeContext';
import { StudentMark } from '../types';
import { computeInternalTotal, calculateGradeAndPoint } from '../utils/academicCalculations';

export const MarksGradeBookView: React.FC = () => {
  const {
    departments,
    students,
    subjects,
    marks,
    updateStudentMark,
    bulkUpdateMarks,
  } = useCollege();

  const [selectedDept, setSelectedDept] = useState(departments[0] || 'Computer Science & Engineering');
  const [selectedSemester, setSelectedSemester] = useState(5);
  const [selectedSubjectCode, setSelectedSubjectCode] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [savedSuccessBanner, setSavedSuccessBanner] = useState(false);

  // Available subjects for the chosen dept and semester
  const availableSubjects = useMemo(() => {
    return subjects.filter(
      (s) => s.department === selectedDept && s.semester === selectedSemester
    );
  }, [subjects, selectedDept, selectedSemester]);

  // Set default subject if none selected or if department changed
  React.useEffect(() => {
    if (availableSubjects.length > 0) {
      if (!selectedSubjectCode || !availableSubjects.some((s) => s.code === selectedSubjectCode)) {
        setSelectedSubjectCode(availableSubjects[0].code);
      }
    } else {
      setSelectedSubjectCode('');
    }
  }, [availableSubjects, selectedSubjectCode]);

  const activeSubject = subjects.find((s) => s.code === selectedSubjectCode);

  // Relevant students for this department & semester
  const relevantStudents = useMemo(() => {
    return students
      .filter((s) => s.department === selectedDept && s.currentSemester === selectedSemester)
      .filter(
        (s) =>
          s.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          s.rollNo.toLowerCase().includes(searchFilter.toLowerCase()) ||
          s.usn.toLowerCase().includes(searchFilter.toLowerCase())
      );
  }, [students, selectedDept, selectedSemester, searchFilter]);

  // Local draft state for batch editing
  const [draftMarks, setDraftMarks] = useState<Record<string, { cie1: number; cie2: number; assignment: number; seeMarks: number }>>({});

  // Sync draft from stored marks
  React.useEffect(() => {
    if (!selectedSubjectCode) return;
    const map: Record<string, { cie1: number; cie2: number; assignment: number; seeMarks: number }> = {};
    relevantStudents.forEach((student) => {
      const existing = marks.find(
        (m) =>
          m.studentId === student.id &&
          m.subjectCode === selectedSubjectCode &&
          m.semester === selectedSemester
      );
      if (existing) {
        map[student.id] = {
          cie1: existing.cie1,
          cie2: existing.cie2,
          assignment: existing.assignment,
          seeMarks: existing.seeMarks,
        };
      } else {
        map[student.id] = {
          cie1: 15,
          cie2: 15,
          assignment: 8,
          seeMarks: 40,
        };
      }
    });
    setDraftMarks(map);
  }, [selectedSubjectCode, selectedSemester, relevantStudents, marks]);

  const handleScoreChange = (
    studentId: string,
    field: 'cie1' | 'cie2' | 'assignment' | 'seeMarks',
    val: number
  ) => {
    setDraftMarks((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: Math.max(0, val),
      },
    }));
  };

  const handleSaveAll = () => {
    if (!activeSubject) return;

    const maxCie = activeSubject.maxCie;
    const maxSee = activeSubject.maxSee;

    const newMarksList: StudentMark[] = relevantStudents.map((student) => {
      const draft = draftMarks[student.id] || { cie1: 15, cie2: 15, assignment: 8, seeMarks: 40 };
      const internalTotal = computeInternalTotal(draft.cie1, draft.cie2, draft.assignment, maxCie);
      const totalMarks = Math.min(100, Math.round(((internalTotal + draft.seeMarks) / (maxCie + maxSee)) * 100));
      const { letterGrade, gradePoint, result } = calculateGradeAndPoint(totalMarks, draft.seeMarks, maxSee);

      return {
        id: `mark-${student.id}-${activeSubject.code}-${selectedSemester}`,
        studentId: student.id,
        subjectCode: activeSubject.code,
        semester: selectedSemester,
        cie1: draft.cie1,
        cie2: draft.cie2,
        assignment: draft.assignment,
        internalTotal,
        seeMarks: draft.seeMarks,
        totalMarks,
        letterGrade,
        gradePoint,
        result,
      };
    });

    bulkUpdateMarks(newMarksList);
    setSavedSuccessBanner(true);
    setTimeout(() => setSavedSuccessBanner(false), 3500);
  };

  // Subject Stats Calculation
  const subjectScores = useMemo(() => {
    if (!activeSubject) return [];
    return relevantStudents.map((s) => {
      const draft = draftMarks[s.id] || { cie1: 0, cie2: 0, assignment: 0, seeMarks: 0 };
      const internalTotal = computeInternalTotal(draft.cie1, draft.cie2, draft.assignment, activeSubject.maxCie);
      const totalMarks = Math.min(100, Math.round(((internalTotal + draft.seeMarks) / (activeSubject.maxCie + activeSubject.maxSee)) * 100));
      const { letterGrade, gradePoint, result } = calculateGradeAndPoint(totalMarks, draft.seeMarks, activeSubject.maxSee);
      return { totalMarks, letterGrade, gradePoint, result };
    });
  }, [relevantStudents, draftMarks, activeSubject]);

  const passedCount = subjectScores.filter((s) => s.result === 'Pass').length;
  const highestScore = subjectScores.length > 0 ? Math.max(...subjectScores.map((s) => s.totalMarks)) : 0;
  const avgScore =
    subjectScores.length > 0
      ? Math.round(subjectScores.reduce((acc, s) => acc + s.totalMarks, 0) / subjectScores.length)
      : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Continuous Internal Evaluation (CIE) & 10-Point Grade Book
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              UGC 10-Pt Standard
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            IA-1, IA-2, Assignment continuous evaluation + Semester End Exam (SEE) automated grading
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSaveAll}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Save Marks & Recalculate CGPA</span>
          </button>
        </div>
      </div>

      {savedSuccessBanner && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center justify-between shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-xs">Marks & Letter Grades Updated Successfully!</p>
              <p className="text-[11px] text-emerald-700">
                All 10-point grade points, Semester SGPA, and cumulative CGPA have been recomputed.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Selectors Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-slate-500 text-[11px] font-semibold mb-1">Department / Branch</label>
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
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-500 text-[11px] font-semibold mb-1">Select Course / Subject</label>
            <select
              value={selectedSubjectCode}
              onChange={(e) => setSelectedSubjectCode(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-bold outline-none"
            >
              {availableSubjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.code}: {sub.name} ({sub.credits} Credits)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-500 text-[11px] font-semibold mb-1">Filter by Student</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Name, Roll No, USN..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Subject Stats Strip */}
        {activeSubject && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100">
                {activeSubject.code}
              </span>
              <span className="font-semibold text-slate-800">{activeSubject.name}</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600">Credits: <strong>{activeSubject.credits}</strong></span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600">
                Max CIE: <strong>{activeSubject.maxCie}</strong> | Max SEE: <strong>{activeSubject.maxSee}</strong>
              </span>
            </div>

            <div className="flex items-center gap-3 font-mono font-semibold">
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Pass Rate: {relevantStudents.length > 0 ? Math.round((passedCount / relevantStudents.length) * 100) : 0}%
              </span>
              <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                Average: {avgScore}/100
              </span>
              <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                Highest: {highestScore}/100
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Marks Table */}
      {relevantStudents.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h4 className="font-bold text-slate-800">No Enrolled Students Found</h4>
          <p className="text-xs text-slate-400 mt-1">
            No students match {selectedDept} (Semester {selectedSemester}).
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-700 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Student Details</th>
                  <th className="p-3.5 text-center">CIE-1 (Max 20)</th>
                  <th className="p-3.5 text-center">CIE-2 (Max 20)</th>
                  <th className="p-3.5 text-center">Assign/Quiz (10)</th>
                  <th className="p-3.5 text-center">Internal (/{activeSubject?.maxCie || 40})</th>
                  <th className="p-3.5 text-center">SEE Theory (/{activeSubject?.maxSee || 60})</th>
                  <th className="p-3.5 text-center">Total (100)</th>
                  <th className="p-3.5 text-center">Letter Grade</th>
                  <th className="p-3.5 text-center">Grade Pt</th>
                  <th className="p-3.5 text-center">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
                {relevantStudents.map((student) => {
                  const draft = draftMarks[student.id] || { cie1: 0, cie2: 0, assignment: 0, seeMarks: 0 };
                  const maxCie = activeSubject ? activeSubject.maxCie : 40;
                  const maxSee = activeSubject ? activeSubject.maxSee : 60;

                  const internalTotal = computeInternalTotal(draft.cie1, draft.cie2, draft.assignment, maxCie);
                  const totalMarks = Math.min(100, Math.round(((internalTotal + draft.seeMarks) / (maxCie + maxSee)) * 100));
                  const { letterGrade, gradePoint, result } = calculateGradeAndPoint(totalMarks, draft.seeMarks, maxSee);
                  const isPass = result === 'Pass';

                  return (
                    <tr key={student.id} className="hover:bg-slate-50/70 transition">
                      {/* Student Info */}
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{student.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {student.rollNo} • USN: {student.usn} (Sec {student.section})
                        </div>
                      </td>

                      {/* CIE 1 */}
                      <td className="p-3.5 text-center">
                        <input
                          type="number"
                          min="0"
                          max="20"
                          value={draft.cie1}
                          onChange={(e) => handleScoreChange(student.id, 'cie1', Number(e.target.value))}
                          className="w-16 px-2 py-1 bg-slate-50 border border-slate-300 rounded-lg text-center font-mono font-bold text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                      </td>

                      {/* CIE 2 */}
                      <td className="p-3.5 text-center">
                        <input
                          type="number"
                          min="0"
                          max="20"
                          value={draft.cie2}
                          onChange={(e) => handleScoreChange(student.id, 'cie2', Number(e.target.value))}
                          className="w-16 px-2 py-1 bg-slate-50 border border-slate-300 rounded-lg text-center font-mono font-bold text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                      </td>

                      {/* Assignment */}
                      <td className="p-3.5 text-center">
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={draft.assignment}
                          onChange={(e) => handleScoreChange(student.id, 'assignment', Number(e.target.value))}
                          className="w-16 px-2 py-1 bg-slate-50 border border-slate-300 rounded-lg text-center font-mono font-bold text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                      </td>

                      {/* Internal Total */}
                      <td className="p-3.5 text-center font-mono font-extrabold text-slate-700 bg-slate-50/50">
                        {internalTotal}
                      </td>

                      {/* SEE Exam */}
                      <td className="p-3.5 text-center">
                        <input
                          type="number"
                          min="0"
                          max={maxSee}
                          value={draft.seeMarks}
                          onChange={(e) => handleScoreChange(student.id, 'seeMarks', Number(e.target.value))}
                          className="w-16 px-2 py-1 bg-indigo-50/60 border border-indigo-300 rounded-lg text-center font-mono font-bold text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-indigo-900"
                        />
                      </td>

                      {/* Total */}
                      <td className="p-3.5 text-center font-mono font-extrabold text-slate-900 text-sm">
                        {totalMarks}
                      </td>

                      {/* Letter Grade */}
                      <td className="p-3.5 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                            letterGrade === 'O' || letterGrade === 'A+'
                              ? 'bg-emerald-100 text-emerald-800'
                              : letterGrade === 'A' || letterGrade === 'B+'
                              ? 'bg-blue-100 text-blue-800'
                              : letterGrade === 'F'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {letterGrade}
                        </span>
                      </td>

                      {/* Grade Point */}
                      <td className="p-3.5 text-center font-mono font-extrabold text-indigo-700 text-sm">
                        {gradePoint}
                      </td>

                      {/* Result */}
                      <td className="p-3.5 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isPass
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {result}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* UGC 10-Point Grading Legend */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-600">
        <h5 className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
          <span>UGC / AICTE 10-Point Letter Grading Reference System</span>
        </h5>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-center text-[11px]">
          <div className="p-2 bg-white rounded-lg border border-slate-200 font-mono"><strong>O (10):</strong> 90-100%</div>
          <div className="p-2 bg-white rounded-lg border border-slate-200 font-mono"><strong>A+ (9):</strong> 80-89%</div>
          <div className="p-2 bg-white rounded-lg border border-slate-200 font-mono"><strong>A (8):</strong> 70-79%</div>
          <div className="p-2 bg-white rounded-lg border border-slate-200 font-mono"><strong>B+ (7):</strong> 60-69%</div>
          <div className="p-2 bg-white rounded-lg border border-slate-200 font-mono"><strong>B (6):</strong> 55-59%</div>
          <div className="p-2 bg-white rounded-lg border border-slate-200 font-mono"><strong>C (5):</strong> 50-54%</div>
          <div className="p-2 bg-white rounded-lg border border-slate-200 font-mono"><strong>P (4):</strong> 40-49%</div>
          <div className="p-2 bg-rose-50 rounded-lg border border-rose-200 font-mono text-rose-700"><strong>F (0):</strong> &lt;40% (Fail)</div>
        </div>
      </div>
    </div>
  );
};
