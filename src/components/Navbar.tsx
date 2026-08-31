import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarCheck,
  Award,
  BookMarked,
  RotateCcw,
  Download,
  Search,
  Bell,
  Plus,
  Menu,
  X,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { useCollege } from '../context/CollegeContext';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAddStudent: () => void;
  onOpenQuickSearch?: () => void;
}

export const Sidebar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddStudent,
}) => {
  const {
    getDefaulterStudents,
    resetToDefaultData,
    exportDataJSON,
  } = useCollege();

  const defaultersCount = getDefaulterStudents(75).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Student Profiles', icon: Users },
    { id: 'grades', label: 'Marks & Grade Book', icon: BookOpen },
    { id: 'attendance', label: 'Attendance (75% Norm)', icon: CalendarCheck, badge: defaultersCount > 0 ? defaultersCount : null },
    { id: 'transcripts', label: 'Grade Cards & Transcripts', icon: Award },
    { id: 'curriculum', label: 'Syllabus & Courses', icon: BookMarked },
  ];

  const handleReset = () => {
    if (window.confirm('Reset all records to standard Indian college sample data?')) {
      resetToDefaultData();
    }
  };

  return (
    <aside className="w-64 bg-indigo-900 flex flex-col shrink-0 min-h-screen text-slate-100 border-r border-indigo-950/40 select-none">
      {/* Brand & Crest */}
      <div className="p-6 flex items-center gap-3 border-b border-indigo-800/80">
        <div className="w-8 h-8 bg-indigo-400 rounded-lg flex items-center justify-center font-bold text-white text-base shadow-sm">
          T
        </div>
        <div className="flex flex-col">
          <span className="text-white font-semibold tracking-wide text-sm leading-tight">
            Technological Board
          </span>
          <span className="text-[10px] text-indigo-300 font-medium">
            Autonomous Board Portal
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 pt-1">
          <p className="text-[10px] font-bold text-indigo-300/70 uppercase tracking-wider">
            Academic Management
          </p>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full p-3 rounded-lg flex items-center gap-3 transition-colors text-xs text-left ${
                isActive
                  ? 'bg-indigo-800 text-white shadow-sm font-semibold'
                  : 'text-indigo-200 hover:bg-indigo-800/60 font-medium'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'opacity-80'}`} />
              <span className="truncate">{item.label}</span>
              {item.badge !== null && item.badge !== undefined && (
                <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white shadow-xs">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Institutional System Status Card */}
      <div className="p-4 border-t border-indigo-800/80 space-y-3">
        <div className="bg-indigo-800/90 p-3.5 rounded-xl text-center text-xs text-indigo-200 border border-indigo-700/40 shadow-xs">
          <div className="flex items-center justify-center gap-1.5 text-white font-semibold text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
            HSC Board Portal Connected
          </div>
          <p className="font-mono mt-1 opacity-70 text-[10px]">
            AY 2024-25 • v2.4.0-Stable
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleReset}
            title="Reset sample dataset"
            className="flex-1 py-1.5 px-2 bg-indigo-950/60 hover:bg-indigo-800 text-indigo-300 hover:text-white rounded-lg text-[11px] font-medium transition flex items-center justify-center gap-1 border border-indigo-800/60"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Demo</span>
          </button>

          <button
            onClick={exportDataJSON}
            title="Export full institutional database JSON"
            className="flex-1 py-1.5 px-2 bg-indigo-950/60 hover:bg-indigo-800 text-indigo-300 hover:text-white rounded-lg text-[11px] font-medium transition flex items-center justify-center gap-1 border border-indigo-800/60"
          >
            <Download className="w-3 h-3" />
            <span>Backup</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

interface HeaderProps {
  activeTab: string;
  onOpenAddStudent: () => void;
  onToggleMobileNav: () => void;
  onOpenQuickSearch?: () => void;
}

export const TopHeader: React.FC<HeaderProps> = ({
  activeTab,
  onOpenAddStudent,
  onToggleMobileNav,
  onOpenQuickSearch,
}) => {
  const {
    departments,
    selectedDepartment,
    setSelectedDepartment,
    selectedSemester,
    setSelectedSemester,
  } = useCollege();

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Academic Overview';
      case 'students':
        return 'Student Dossiers & Profiles';
      case 'grades':
        return 'Marks & Grade Book (10-Pt)';
      case 'attendance':
        return 'Attendance Register (75% UGC)';
      case 'transcripts':
        return 'Official Transcripts & Grade Cards';
      case 'curriculum':
        return 'Curriculum & Course Schema';
      default:
        return 'Academic Overview';
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 shadow-xs z-20">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onToggleMobileNav}
          className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              {getPageTitle()}
            </h1>
            <span className="bg-emerald-100 text-emerald-700 text-xs px-2.5 py-0.5 rounded-full font-medium hidden sm:inline-block">
              Term II Active
            </span>
          </div>
        </div>
      </div>

      {/* Right Actions & Registrar Profile */}
      <div className="flex items-center gap-3 sm:gap-6">
        {/* Department Filter (Desktop) */}
        <div className="hidden lg:flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs">
          <Building2 className="w-3.5 h-3.5 text-indigo-600" />
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="bg-transparent text-slate-700 font-medium outline-none cursor-pointer text-xs"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Semester Selector (Desktop) */}
        <div className="hidden xl:flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs">
          <span className="text-slate-400 font-medium">Sem:</span>
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(Number(e.target.value))}
            className="bg-transparent text-slate-800 font-bold outline-none cursor-pointer text-xs"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>
                Sem {s}
              </option>
            ))}
          </select>
        </div>

        {/* Add Student Primary Action Button */}
        <button
          onClick={onOpenAddStudent}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-semibold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Student</span>
        </button>

        {/* Notification Bell */}
        <div className="relative text-slate-500 hover:text-slate-800 cursor-pointer p-1 transition">
          <span className="absolute 0 top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          <Bell className="w-5 h-5" />
        </div>

        {/* Registrar User Info */}
        <div className="flex items-center gap-3 pl-3 sm:pl-6 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-900 leading-tight">
              Admin Registrar
            </p>
            <p className="text-[10px] text-slate-500 uppercase tracking-tighter">
              Apex Autonomous Board
            </p>
          </div>
          <div className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300/80 flex items-center justify-center font-bold text-slate-700 text-xs shadow-xs">
            AR
          </div>
        </div>
      </div>
    </header>
  );
};

// Legacy Navbar compatibility wrapper
export const Navbar: React.FC<NavbarProps> = (props) => {
  return <Sidebar {...props} />;
};
