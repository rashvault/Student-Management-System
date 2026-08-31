import React, { useState } from 'react';
import {
  BookMarked,
  Plus,
  Trash2,
  Building,
  CheckCircle2,
  Layers,
  BookOpen,
} from 'lucide-react';
import { useCollege } from '../context/CollegeContext';
import { Subject, Department, SubjectType } from '../types';

export const SubjectManagerView: React.FC = () => {
  const { departments, subjects, addSubject, deleteSubject } = useCollege();

  const [selectedDept, setSelectedDept] = useState<Department>(departments[0] || 'Computer Science & Engineering');
  const [selectedSemester, setSelectedSemester] = useState<number>(5);

  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubName, setNewSubName] = useState('');
  const [newCredits, setNewCredits] = useState<number>(4);
  const [newType, setNewType] = useState<SubjectType>('Theory');
  const [newMaxCie, setNewMaxCie] = useState<number>(40);
  const [newMaxSee, setNewMaxSee] = useState<number>(60);
  const [successMsg, setSuccessMsg] = useState('');

  const filteredSubjects = subjects.filter(
    (s) => s.department === selectedDept && s.semester === selectedSemester
  );

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubCode.trim() || !newSubName.trim()) return;

    const newSub: Subject = {
      code: newSubCode.toUpperCase().trim(),
      name: newSubName.trim(),
      department: selectedDept,
      semester: selectedSemester,
      credits: Number(newCredits),
      type: newType,
      maxCie: Number(newMaxCie),
      maxSee: Number(newMaxSee),
      minPassPercentage: 40,
    };

    addSubject(newSub);
    setNewSubCode('');
    setNewSubName('');
    setIsAddingSubject(false);
    setSuccessMsg(`Subject ${newSub.code} added successfully.`);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleDelete = (code: string, name: string) => {
    if (window.confirm(`Delete course "${code} - ${name}"?`)) {
      deleteSubject(code);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Curriculum Scheme & Subject Directory
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              Autonomous Syllabus
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Credit allocations, CIE/SEE evaluation weightages, Theory and Practical Course Codes
          </p>
        </div>

        <button
          onClick={() => setIsAddingSubject(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Subject</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Selectors Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="w-full sm:w-72">
          <label className="block text-slate-500 text-[11px] font-semibold mb-1">Department</label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value as Department)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium outline-none"
          >
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className="w-full sm:w-48">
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
      </div>

      {/* Add Subject Modal / Form */}
      {isAddingSubject && (
        <div className="bg-indigo-50/50 border border-indigo-200 rounded-2xl p-5 shadow-xs animate-in fade-in space-y-4">
          <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-indigo-700">
              Add New Course to Syllabus
            </h4>
            <button
              onClick={() => setIsAddingSubject(false)}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Subject Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS508"
                  value={newSubCode}
                  onChange={(e) => setNewSubCode(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono font-bold text-xs uppercase outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-600 font-semibold mb-1">Course Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Machine Learning & Deep Neural Networks"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Course Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as SubjectType)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs outline-none"
                >
                  <option value="Theory">Theory</option>
                  <option value="Lab / Practical">Lab / Practical</option>
                  <option value="Elective">Elective</option>
                  <option value="Project">Project / Seminar</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Credits (C)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="10"
                  value={newCredits}
                  onChange={(e) => setNewCredits(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Max CIE Internal Marks</label>
                <input
                  type="number"
                  min="20"
                  max="100"
                  value={newMaxCie}
                  onChange={(e) => setNewMaxCie(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Max SEE External Marks</label>
                <input
                  type="number"
                  min="20"
                  max="100"
                  value={newMaxSee}
                  onChange={(e) => setNewMaxSee(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow transition"
              >
                Save Subject to Syllabus
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Subject List Cards */}
      {filteredSubjects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h4 className="font-bold text-slate-800">No Subjects in Syllabus</h4>
          <p className="text-xs text-slate-400 mt-1">
            Click "Add New Subject" to configure courses for {selectedDept} (Sem {selectedSemester}).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSubjects.map((sub) => (
            <div
              key={sub.code}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono font-bold text-indigo-700 text-base bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                    {sub.code}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      sub.type.includes('Lab')
                        ? 'bg-teal-50 text-teal-700 border border-teal-200'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {sub.type}
                  </span>
                </div>

                <h4 className="font-bold text-sm text-slate-900 leading-snug">{sub.name}</h4>
                <p className="text-xs text-slate-500">
                  {sub.department.split('&')[0]} • Semester {sub.semester}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <div className="space-x-3">
                  <span>Credits: <strong className="font-mono text-slate-900">{sub.credits}</strong></span>
                  <span>CIE/SEE: <strong className="font-mono">{sub.maxCie}/{sub.maxSee}</strong></span>
                </div>

                <button
                  onClick={() => handleDelete(sub.code, sub.name)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  title="Remove course"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
