import React, { useState } from 'react';
import { CollegeProvider } from './context/CollegeContext';
import { Sidebar, TopHeader } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { StudentProfilesView } from './components/StudentProfilesView';
import { MarksGradeBookView } from './components/MarksGradeBookView';
import { AttendanceRegisterView } from './components/AttendanceRegisterView';
import { OfficialMarksheetView } from './components/OfficialMarksheetView';
import { SubjectManagerView } from './components/SubjectManagerView';
import { StudentDossierModal } from './components/StudentDossierModal';
import { AddEditStudentModal } from './components/AddEditStudentModal';
import { DefaulterNoticeModal } from './components/DefaulterNoticeModal';
import { X } from 'lucide-react';

function MainAppContent() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [isDefaulterModalOpen, setIsDefaulterModalOpen] = useState(false);
  const [marksheetStudentId, setMarksheetStudentId] = useState<string | null>(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const handleOpenMarksheet = (studentId: string) => {
    setMarksheetStudentId(studentId);
    setSelectedStudentId(null);
    setActiveTab('transcripts');
  };

  const handleOpenEditStudent = (studentId: string) => {
    setEditingStudentId(studentId);
    setSelectedStudentId(null);
    setIsAddStudentOpen(true);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setIsMobileNavOpen(false);
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-800 overflow-hidden selection:bg-indigo-500 selection:text-white">
      {/* Desktop Persistent Left Sidebar */}
      <div className="hidden md:flex shrink-0">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          onOpenAddStudent={() => {
            setEditingStudentId(null);
            setIsAddStudentOpen(true);
          }}
        />
      </div>

      {/* Mobile Drawer Navigation Backdrop & Sidebar */}
      {isMobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileNavOpen(false)}
          />
          <div className="relative flex-1 max-w-xs w-full bg-indigo-900 z-10 flex flex-col h-full">
            <div className="absolute top-4 right-4 z-20">
              <button
                onClick={() => setIsMobileNavOpen(false)}
                className="p-2 text-indigo-200 hover:text-white bg-indigo-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <Sidebar
              activeTab={activeTab}
              setActiveTab={handleTabChange}
              onOpenAddStudent={() => {
                setIsMobileNavOpen(false);
                setEditingStudentId(null);
                setIsAddStudentOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-slate-50">
        {/* Top Header */}
        <TopHeader
          activeTab={activeTab}
          onOpenAddStudent={() => {
            setEditingStudentId(null);
            setIsAddStudentOpen(true);
          }}
          onToggleMobileNav={() => setIsMobileNavOpen((prev) => !prev)}
        />

        {/* Scrollable View Content Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto w-full">
            {activeTab === 'dashboard' && (
              <DashboardView
                onSelectStudent={(id) => setSelectedStudentId(id)}
                onOpenDefaulterModal={() => setIsDefaulterModalOpen(true)}
                onOpenMarksheet={handleOpenMarksheet}
                onOpenAddStudent={() => {
                  setEditingStudentId(null);
                  setIsAddStudentOpen(true);
                }}
                onNavigateToTab={handleTabChange}
              />
            )}

            {activeTab === 'students' && (
              <StudentProfilesView
                onSelectStudent={(id) => setSelectedStudentId(id)}
                onEditStudent={handleOpenEditStudent}
                onOpenAddStudent={() => {
                  setEditingStudentId(null);
                  setIsAddStudentOpen(true);
                }}
                onOpenMarksheet={handleOpenMarksheet}
              />
            )}

            {activeTab === 'grades' && <MarksGradeBookView />}

            {activeTab === 'attendance' && (
              <AttendanceRegisterView
                onOpenDefaulterModal={() => setIsDefaulterModalOpen(true)}
                onSelectStudent={(id) => setSelectedStudentId(id)}
              />
            )}

            {activeTab === 'transcripts' && (
              <OfficialMarksheetView initialStudentId={marksheetStudentId} />
            )}

            {activeTab === 'curriculum' && <SubjectManagerView />}
          </div>
        </main>
      </div>

      {/* Student Comprehensive Dossier Modal */}
      {selectedStudentId && (
        <StudentDossierModal
          studentId={selectedStudentId}
          onClose={() => setSelectedStudentId(null)}
          onOpenMarksheet={handleOpenMarksheet}
          onEditStudent={handleOpenEditStudent}
        />
      )}

      {/* Add / Edit Student Modal */}
      {isAddStudentOpen && (
        <AddEditStudentModal
          studentId={editingStudentId}
          onClose={() => {
            setIsAddStudentOpen(false);
            setEditingStudentId(null);
          }}
        />
      )}

      {/* Defaulter Action and Parent Notice Generator Modal */}
      {isDefaulterModalOpen && (
        <DefaulterNoticeModal onClose={() => setIsDefaulterModalOpen(false)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <CollegeProvider>
      <MainAppContent />
    </CollegeProvider>
  );
}
