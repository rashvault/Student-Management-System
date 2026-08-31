import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Users,
  Grid,
  List,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Printer,
  Home,
  Phone,
  GraduationCap,
  ShieldAlert,
  ArrowUpDown,
  Building,
  UserCheck,
} from 'lucide-react';
import { useCollege } from '../context/CollegeContext';
import { Student } from '../types';

interface StudentProfilesViewProps {
  onSelectStudent: (studentId: string) => void;
  onEditStudent: (studentId: string) => void;
  onOpenAddStudent: () => void;
  onOpenMarksheet: (studentId: string) => void;
}

export const StudentProfilesView: React.FC<StudentProfilesViewProps> = ({
  onSelectStudent,
  onEditStudent,
  onOpenAddStudent,
  onOpenMarksheet,
}) => {
  const {
    students,
    departments,
    deleteStudent,
    getStudentFullReport,
  } = useCollege();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [filterSemester, setFilterSemester] = useState('All');
  const [filterSection, setFilterSection] = useState('All');
  const [filterHostel, setFilterHostel] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [sortBy, setSortBy] = useState<'rollNo' | 'name' | 'cgpa' | 'attendance'>('rollNo');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Filter and sort students
  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        const matchesSearch =
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.rollNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.usn.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.phone.includes(searchQuery) ||
          s.address.city.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesDept = filterDept === 'All' || s.department === filterDept;
        const matchesSem = filterSemester === 'All' || s.currentSemester.toString() === filterSemester;
        const matchesSec = filterSection === 'All' || s.section === filterSection;
        const matchesHostel = filterHostel === 'All' || s.hostelStatus === filterHostel;
        const matchesCategory = filterCategory === 'All' || s.category === filterCategory;

        return matchesSearch && matchesDept && matchesSem && matchesSec && matchesHostel && matchesCategory;
      })
      .sort((a, b) => {
        const reportA = getStudentFullReport(a.id);
        const reportB = getStudentFullReport(b.id);

        let comparison = 0;
        if (sortBy === 'rollNo') {
          comparison = a.rollNo.localeCompare(b.rollNo);
        } else if (sortBy === 'name') {
          comparison = a.name.localeCompare(b.name);
        } else if (sortBy === 'cgpa') {
          comparison = (reportA?.currentCgpa || 0) - (reportB?.currentCgpa || 0);
        } else if (sortBy === 'attendance') {
          comparison =
            (reportA?.overallAttendancePercentage || 0) - (reportB?.overallAttendancePercentage || 0);
        }

        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [
    students,
    searchQuery,
    filterDept,
    filterSemester,
    filterSection,
    filterHostel,
    filterCategory,
    sortBy,
    sortOrder,
    getStudentFullReport,
  ]);

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleDelete = (student: Student) => {
    if (window.confirm(`Are you sure you want to remove student "${student.name}" (${student.rollNo}) from the college database?`)) {
      deleteStudent(student.id);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Action Bar & Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Student Profiles Directory</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {filteredStudents.length} Students Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage comprehensive academic dossiers, University Seat Numbers (USN), and personal records
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                viewMode === 'table' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                viewMode === 'grid' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
          </div>

          <button
            onClick={onOpenAddStudent}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Admit Student</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Name, College Roll No (22BCSE042), USN (1MS22CS042), City..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
            />
          </div>

          {/* Department Filter */}
          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="w-full lg:w-48 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none cursor-pointer font-medium"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          {/* Semester Filter */}
          <select
            value={filterSemester}
            onChange={(e) => setFilterSemester(e.target.value)}
            className="w-full lg:w-32 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none cursor-pointer font-medium"
          >
            <option value="All">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>Sem {s}</option>
            ))}
          </select>

          {/* Section Filter */}
          <select
            value={filterSection}
            onChange={(e) => setFilterSection(e.target.value)}
            className="w-full lg:w-28 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none cursor-pointer font-medium"
          >
            <option value="All">All Secs</option>
            <option value="A">Section A</option>
            <option value="B">Section B</option>
            <option value="C">Section C</option>
          </select>

          {/* Hostel Status Filter */}
          <select
            value={filterHostel}
            onChange={(e) => setFilterHostel(e.target.value)}
            className="w-full lg:w-32 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 outline-none cursor-pointer font-medium"
          >
            <option value="All">All Hostels</option>
            <option value="Hosteller">Hosteller</option>
            <option value="Day Scholar">Day Scholar</option>
          </select>
        </div>
      </div>

      {/* Main Content: Table or Card Grid */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="text-base font-bold text-slate-800">No Students Found</h3>
          <p className="text-xs text-slate-400 mt-1">
            Try adjusting your search query or filter parameters.
          </p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/80 text-slate-700 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th
                    onClick={() => toggleSort('name')}
                    className="p-3.5 cursor-pointer hover:bg-slate-100 transition"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Student Name</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th
                    onClick={() => toggleSort('rollNo')}
                    className="p-3.5 cursor-pointer hover:bg-slate-100 transition"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Roll No / USN</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="p-3.5">Branch & Sem</th>
                  <th className="p-3.5">Category & Quota</th>
                  <th
                    onClick={() => toggleSort('cgpa')}
                    className="p-3.5 text-center cursor-pointer hover:bg-slate-100 transition"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>10-Pt CGPA</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th
                    onClick={() => toggleSort('attendance')}
                    className="p-3.5 text-center cursor-pointer hover:bg-slate-100 transition"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Attendance %</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
                {filteredStudents.map((student) => {
                  const report = getStudentFullReport(student.id);
                  const cgpa = report?.currentCgpa || 0;
                  const att = report?.overallAttendancePercentage || 100;
                  const isSafeAtt = att >= 75;
                  const isCondonation = att >= 65 && att < 75;

                  return (
                    <tr key={student.id} className="hover:bg-slate-50/70 transition">
                      {/* Name & Photo */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                            {student.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                          </div>
                          <div>
                            <span
                              onClick={() => onSelectStudent(student.id)}
                              className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer block"
                            >
                              {student.name}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {student.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Roll No & USN */}
                      <td className="p-3.5">
                        <div className="font-mono font-bold text-slate-900">{student.rollNo}</div>
                        <span className="text-[10px] text-slate-400 font-mono">USN: {student.usn}</span>
                      </td>

                      {/* Department & Sem */}
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-800">{student.department.split('&')[0]}</div>
                        <span className="text-[11px] text-slate-500">
                          Sem {student.currentSemester} (Sec {student.section})
                        </span>
                      </td>

                      {/* Quota & Category */}
                      <td className="p-3.5">
                        <div className="font-medium text-slate-700">{student.category}</div>
                        <span className="text-[10px] text-slate-400">{student.quota.split('/')[0]}</span>
                      </td>

                      {/* CGPA Badge */}
                      <td className="p-3.5 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold font-mono ${
                            cgpa >= 8.5
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : cgpa >= 7.0
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {cgpa.toFixed(2)}
                        </span>
                      </td>

                      {/* Attendance Badge */}
                      <td className="p-3.5 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold font-mono ${
                            isSafeAtt
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isCondonation
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse'
                          }`}
                        >
                          {att}%
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onSelectStudent(student.id)}
                            title="View Full Student Dossier"
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onOpenMarksheet(student.id)}
                            title="Generate Official Marksheet"
                            className="p-1.5 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onEditStudent(student.id)}
                            title="Edit Student Info"
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(student)}
                            title="Delete Student"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Card Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map((student) => {
            const report = getStudentFullReport(student.id);
            const cgpa = report?.currentCgpa || 0;
            const att = report?.overallAttendancePercentage || 100;
            const isSafeAtt = att >= 75;

            return (
              <div
                key={student.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-blue-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                        {student.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <h4
                          onClick={() => onSelectStudent(student.id)}
                          className="font-bold text-sm text-slate-900 hover:text-indigo-600 cursor-pointer"
                        >
                          {student.name}
                        </h4>
                        <span className="text-xs text-slate-500 font-mono">
                          {student.rollNo} • {student.usn}
                        </span>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-semibold">
                      Sec {student.section}
                    </span>
                  </div>

                  <div className="mt-3 text-xs text-slate-600 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{student.department} (Sem {student.currentSemester})</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Home className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{student.hostelStatus} {student.roomNo ? `(${student.roomNo})` : ''}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">CGPA</span>
                      <span className="font-mono font-bold text-indigo-700 text-sm">{cgpa.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Attendance</span>
                      <span
                        className={`font-mono font-bold text-sm ${
                          isSafeAtt ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {att}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onSelectStudent(student.id)}
                      className="px-2.5 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-semibold transition"
                    >
                      Dossier
                    </button>
                    <button
                      onClick={() => onOpenMarksheet(student.id)}
                      className="p-1.5 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
