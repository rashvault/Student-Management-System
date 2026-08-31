import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Department,
  Student,
  Subject,
  StudentMark,
  DailyAttendanceRecord,
  StudentAttendanceSummary,
  SemesterSGPARecord,
  StudentFullAcademicReport,
  AttendanceStatus,
} from '../types';
import {
  INITIAL_DEPARTMENTS,
  INITIAL_SUBJECTS,
  INITIAL_STUDENTS,
  INITIAL_STUDENT_MARKS,
  INITIAL_SEMESTER_HISTORY,
  INITIAL_ATTENDANCE_DATA,
} from '../data/mockIndianCollegeData';
import {
  calculateGradeAndPoint,
  computeInternalTotal,
  calculateSGPA,
  calculateCGPA,
  calculateAttendanceMetrics,
} from '../utils/academicCalculations';

interface CollegeContextType {
  departments: Department[];
  students: Student[];
  subjects: Subject[];
  marks: StudentMark[];
  attendance: typeof INITIAL_ATTENDANCE_DATA;
  semesterHistory: typeof INITIAL_SEMESTER_HISTORY;
  
  // Active Filter / Navigation Context
  selectedDepartment: string;
  setSelectedDepartment: (dept: string) => void;
  selectedSemester: number;
  setSelectedSemester: (sem: number) => void;
  
  // Student Actions
  addStudent: (student: Omit<Student, 'id'>) => Student;
  updateStudent: (student: Student) => void;
  deleteStudent: (studentId: string) => void;
  
  // Marks Actions
  updateStudentMark: (
    studentId: string,
    subjectCode: string,
    semester: number,
    cie1: number,
    cie2: number,
    assignment: number,
    seeMarks: number
  ) => void;
  bulkUpdateMarks: (newMarks: StudentMark[]) => void;
  
  // Attendance Actions
  markDailyAttendance: (
    subjectCode: string,
    date: string,
    records: { studentId: string; status: AttendanceStatus }[]
  ) => void;
  updateStudentSubjectAttendance: (
    studentId: string,
    subjectCode: string,
    attended: number,
    totalHeld: number,
    onDuty?: number,
    medical?: number
  ) => void;
  
  // Subject Actions
  addSubject: (subject: Subject) => void;
  deleteSubject: (code: string) => void;
  
  // Computed Data Queries
  getStudentFullReport: (studentId: string) => StudentFullAcademicReport | null;
  getStudentAttendanceSummaries: (studentId: string, semester?: number) => StudentAttendanceSummary[];
  getDefaulterStudents: (thresholdPercentage?: number) => {
    student: Student;
    overallAttendance: number;
    shortageSubjects: { subject: Subject; percentage: number; classesNeeded: number }[];
  }[];
  getTopRankers: (department?: string, semester?: number, limit?: number) => {
    student: Student;
    cgpa: number;
    sgpa: number;
    rank: number;
  }[];
  
  // System Tools
  resetToDefaultData: () => void;
  exportDataJSON: () => void;
  importDataJSON: (jsonString: string) => boolean;
}

const CollegeContext = createContext<CollegeContextType | undefined>(undefined);

const STORAGE_KEYS = {
  STUDENTS: 'sms_indian_students_v1',
  SUBJECTS: 'sms_indian_subjects_v1',
  MARKS: 'sms_indian_marks_v1',
  ATTENDANCE: 'sms_indian_attendance_v1',
  HISTORY: 'sms_indian_history_v1',
};

export const CollegeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [departments] = useState<Department[]>(INITIAL_DEPARTMENTS);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [selectedSemester, setSelectedSemester] = useState<number>(5);

  // Initialize state from localStorage or initial dataset
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
    return saved ? JSON.parse(saved) : INITIAL_SUBJECTS;
  });

  const [marks, setMarks] = useState<StudentMark[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MARKS);
    return saved ? JSON.parse(saved) : INITIAL_STUDENT_MARKS;
  });

  const [attendance, setAttendance] = useState<typeof INITIAL_ATTENDANCE_DATA>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE_DATA;
  });

  const [semesterHistory, setSemesterHistory] = useState<typeof INITIAL_SEMESTER_HISTORY>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return saved ? JSON.parse(saved) : INITIAL_SEMESTER_HISTORY;
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MARKS, JSON.stringify(marks));
  }, [marks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(semesterHistory));
  }, [semesterHistory]);

  // Actions
  const addStudent = (newStudentData: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...newStudentData,
      id: `std-${Date.now()}`,
    };
    setStudents((prev) => [newStudent, ...prev]);
    return newStudent;
  };

  const updateStudent = (updatedStudent: Student) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );
  };

  const deleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    setMarks((prev) => prev.filter((m) => m.studentId !== studentId));
    setAttendance((prev) => prev.filter((a) => a.studentId !== studentId));
  };

  const updateStudentMark = (
    studentId: string,
    subjectCode: string,
    semester: number,
    cie1: number,
    cie2: number,
    assignment: number,
    seeMarks: number
  ) => {
    const subject = subjects.find((s) => s.code === subjectCode);
    const maxCie = subject ? subject.maxCie : 40;
    const maxSee = subject ? subject.maxSee : 60;

    const internalTotal = computeInternalTotal(cie1, cie2, assignment, maxCie);
    const totalMarks = Math.min(100, Math.round(((internalTotal + seeMarks) / (maxCie + maxSee)) * 100));
    const { letterGrade, gradePoint, result } = calculateGradeAndPoint(totalMarks, seeMarks, maxSee);

    const markId = `mark-${studentId}-${subjectCode}-${semester}`;
    const newMark: StudentMark = {
      id: markId,
      studentId,
      subjectCode,
      semester,
      cie1,
      cie2,
      assignment,
      internalTotal,
      seeMarks,
      totalMarks,
      letterGrade,
      gradePoint,
      result,
    };

    setMarks((prev) => {
      const existsIndex = prev.findIndex(
        (m) => m.studentId === studentId && m.subjectCode === subjectCode && m.semester === semester
      );
      if (existsIndex >= 0) {
        const next = [...prev];
        next[existsIndex] = newMark;
        return next;
      }
      return [...prev, newMark];
    });
  };

  const bulkUpdateMarks = (newMarks: StudentMark[]) => {
    setMarks((prev) => {
      const copy = [...prev];
      newMarks.forEach((nm) => {
        const idx = copy.findIndex(
          (m) => m.studentId === nm.studentId && m.subjectCode === nm.subjectCode && m.semester === nm.semester
        );
        if (idx >= 0) {
          copy[idx] = nm;
        } else {
          copy.push(nm);
        }
      });
      return copy;
    });
  };

  const markDailyAttendance = (
    subjectCode: string,
    date: string,
    records: { studentId: string; status: AttendanceStatus }[]
  ) => {
    setAttendance((prev) => {
      const nextAttendance = [...prev];
      records.forEach(({ studentId, status }) => {
        const index = nextAttendance.findIndex(
          (a) => a.studentId === studentId && a.subjectCode === subjectCode
        );

        if (index >= 0) {
          const current = nextAttendance[index];
          let attendedInc = 0;
          let odInc = 0;
          let medInc = 0;

          if (status === 'Present') attendedInc = 1;
          else if (status === 'OnDuty') odInc = 1;
          else if (status === 'Medical') medInc = 1;

          nextAttendance[index] = {
            ...current,
            totalHeld: current.totalHeld + 1,
            attended: current.attended + attendedInc,
            onDuty: current.onDuty + odInc,
            medical: current.medical + medInc,
          };
        } else {
          nextAttendance.push({
            studentId,
            subjectCode,
            totalHeld: 1,
            attended: status === 'Present' ? 1 : 0,
            onDuty: status === 'OnDuty' ? 1 : 0,
            medical: status === 'Medical' ? 1 : 0,
          });
        }
      });
      return nextAttendance;
    });
  };

  const updateStudentSubjectAttendance = (
    studentId: string,
    subjectCode: string,
    attended: number,
    totalHeld: number,
    onDuty: number = 0,
    medical: number = 0
  ) => {
    setAttendance((prev) => {
      const idx = prev.findIndex((a) => a.studentId === studentId && a.subjectCode === subjectCode);
      const updated = {
        studentId,
        subjectCode,
        attended: Math.min(attended, totalHeld),
        totalHeld,
        onDuty,
        medical,
      };

      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [...prev, updated];
    });
  };

  const addSubject = (subject: Subject) => {
    setSubjects((prev) => [...prev, subject]);
  };

  const deleteSubject = (code: string) => {
    setSubjects((prev) => prev.filter((s) => s.code !== code));
  };

  const getStudentAttendanceSummaries = (studentId: string, semester?: number): StudentAttendanceSummary[] => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return [];

    const targetSemester = semester || student.currentSemester;
    const relevantSubjects = subjects.filter(
      (s) => s.department === student.department && s.semester === targetSemester
    );

    return relevantSubjects.map((sub) => {
      const record = attendance.find(
        (a) => a.studentId === studentId && a.subjectCode === sub.code
      ) || {
        studentId,
        subjectCode: sub.code,
        totalHeld: 0,
        attended: 0,
        onDuty: 0,
        medical: 0,
      };

      const metrics = calculateAttendanceMetrics(
        record.attended,
        record.onDuty,
        record.medical,
        record.totalHeld
      );

      return {
        studentId,
        subjectCode: sub.code,
        totalHeld: record.totalHeld,
        attended: record.attended,
        onDuty: record.onDuty,
        medical: record.medical,
        percentage: metrics.percentage,
        effectivePercentage: metrics.effectivePercentage,
        status: metrics.status,
        canBunk: metrics.canBunk,
        classesToAttend: metrics.classesToAttend,
      };
    });
  };

  const getStudentFullReport = (studentId: string): StudentFullAcademicReport | null => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return null;

    const currentMarks = marks.filter(
      (m) => m.studentId === studentId && m.semester === student.currentSemester
    );
    const currentAttendance = getStudentAttendanceSummaries(studentId, student.currentSemester);

    // Calculate current semester SGPA
    const relevantSubjects = subjects.filter(
      (s) => s.department === student.department && s.semester === student.currentSemester
    );
    const currentSgpaCalc = calculateSGPA(currentMarks, relevantSubjects);

    // Historical records
    const hist = semesterHistory[studentId] || [];
    const fullSemHistory: SemesterSGPARecord[] = hist.map((h) => ({
      semester: h.semester,
      sgpa: h.sgpa,
      creditsRegistered: h.creditsRegistered,
      creditsEarned: h.creditsEarned,
      totalMarksObtained: Math.round(h.sgpa * 9.5 * 10), // approximate
      maxMarksTotal: h.creditsRegistered * 100,
      percentage: Number(((h.sgpa - 0.75) * 10).toFixed(1)),
      hasBacklogs: h.hasBacklogs,
      backlogsCount: h.hasBacklogs ? 1 : 0,
    }));

    // Add current semester to history computation
    if (currentMarks.length > 0) {
      fullSemHistory.push({
        semester: student.currentSemester,
        sgpa: currentSgpaCalc.sgpa,
        creditsRegistered: currentSgpaCalc.creditsRegistered,
        creditsEarned: currentSgpaCalc.creditsEarned,
        totalMarksObtained: currentMarks.reduce((acc, m) => acc + m.totalMarks, 0),
        maxMarksTotal: currentMarks.length * 100,
        percentage: Number(((currentSgpaCalc.sgpa - 0.75) * 10).toFixed(1)),
        hasBacklogs: currentSgpaCalc.hasBacklogs,
        backlogsCount: currentMarks.filter((m) => m.result === 'Fail' || m.result === 'Backlog').length,
      });
    }

    const currentCgpa = calculateCGPA(fullSemHistory);
    const totalCreditsEarned = fullSemHistory.reduce((acc, s) => acc + s.creditsEarned, 0);

    // Calculate overall attendance
    let totalClasses = 0;
    let totalAttendedEffective = 0;
    currentAttendance.forEach((att) => {
      totalClasses += att.totalHeld;
      totalAttendedEffective += att.attended + att.onDuty;
    });

    const overallAttendancePercentage =
      totalClasses > 0 ? Number(((totalAttendedEffective / totalClasses) * 100).toFixed(1)) : 100;

    return {
      student,
      currentCgpa: currentCgpa || 8.0,
      totalCreditsEarned,
      totalCreditsRequired: 160,
      overallAttendancePercentage,
      semesters: fullSemHistory,
      currentMarks,
      currentAttendance,
    };
  };

  const getDefaulterStudents = (thresholdPercentage: number = 75) => {
    return students
      .map((student) => {
        const attSummaries = getStudentAttendanceSummaries(student.id, student.currentSemester);
        let totalHeld = 0;
        let totalAttended = 0;

        attSummaries.forEach((a) => {
          totalHeld += a.totalHeld;
          totalAttended += a.attended + a.onDuty;
        });

        const overall = totalHeld > 0 ? (totalAttended / totalHeld) * 100 : 100;
        const shortageSubjects = attSummaries
          .filter((a) => a.effectivePercentage < thresholdPercentage)
          .map((a) => {
            const sub = subjects.find((s) => s.code === a.subjectCode)!;
            return {
              subject: sub || { code: a.subjectCode, name: a.subjectCode },
              percentage: a.effectivePercentage,
              classesNeeded: a.classesToAttend,
            };
          });

        return {
          student,
          overallAttendance: Number(overall.toFixed(1)),
          shortageSubjects,
        };
      })
      .filter((res) => res.overallAttendance < thresholdPercentage || res.shortageSubjects.length > 0);
  };

  const getTopRankers = (dept?: string, sem?: number, limit: number = 5) => {
    let list = students;
    if (dept && dept !== 'All') {
      list = list.filter((s) => s.department === dept);
    }
    if (sem) {
      list = list.filter((s) => s.currentSemester === sem);
    }

    const withCgpa = list.map((s) => {
      const report = getStudentFullReport(s.id);
      const currentSemMarks = marks.filter((m) => m.studentId === s.id && m.semester === s.currentSemester);
      const relevantSubs = subjects.filter((sub) => sub.department === s.department && sub.semester === s.currentSemester);
      const sgpaObj = calculateSGPA(currentSemMarks, relevantSubs);

      return {
        student: s,
        cgpa: report?.currentCgpa || 0,
        sgpa: sgpaObj.sgpa || 0,
      };
    });

    withCgpa.sort((a, b) => b.cgpa - a.cgpa || b.sgpa - a.sgpa);

    return withCgpa.slice(0, limit).map((item, index) => ({
      ...item,
      rank: index + 1,
    }));
  };

  const resetToDefaultData = () => {
    localStorage.removeItem(STORAGE_KEYS.STUDENTS);
    localStorage.removeItem(STORAGE_KEYS.SUBJECTS);
    localStorage.removeItem(STORAGE_KEYS.MARKS);
    localStorage.removeItem(STORAGE_KEYS.ATTENDANCE);
    localStorage.removeItem(STORAGE_KEYS.HISTORY);

    setStudents(INITIAL_STUDENTS);
    setSubjects(INITIAL_SUBJECTS);
    setMarks(INITIAL_STUDENT_MARKS);
    setAttendance(INITIAL_ATTENDANCE_DATA);
    setSemesterHistory(INITIAL_SEMESTER_HISTORY);
  };

  const exportDataJSON = () => {
    const fullBackup = {
      exportDate: new Date().toISOString(),
      institution: 'Vidyapeeth Institute of Technology & Higher Studies',
      students,
      subjects,
      marks,
      attendance,
      semesterHistory,
    };

    const blob = new Blob([JSON.stringify(fullBackup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `college_sms_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importDataJSON = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.students && Array.isArray(parsed.students)) {
        setStudents(parsed.students);
      }
      if (parsed.subjects && Array.isArray(parsed.subjects)) {
        setSubjects(parsed.subjects);
      }
      if (parsed.marks && Array.isArray(parsed.marks)) {
        setMarks(parsed.marks);
      }
      if (parsed.attendance && Array.isArray(parsed.attendance)) {
        setAttendance(parsed.attendance);
      }
      if (parsed.semesterHistory) {
        setSemesterHistory(parsed.semesterHistory);
      }
      return true;
    } catch (e) {
      console.error('Failed to import backup data:', e);
      return false;
    }
  };

  return (
    <CollegeContext.Provider
      value={{
        departments,
        students,
        subjects,
        marks,
        attendance,
        semesterHistory,
        selectedDepartment,
        setSelectedDepartment,
        selectedSemester,
        setSelectedSemester,
        addStudent,
        updateStudent,
        deleteStudent,
        updateStudentMark,
        bulkUpdateMarks,
        markDailyAttendance,
        updateStudentSubjectAttendance,
        addSubject,
        deleteSubject,
        getStudentFullReport,
        getStudentAttendanceSummaries,
        getDefaulterStudents,
        getTopRankers,
        resetToDefaultData,
        exportDataJSON,
        importDataJSON,
      }}
    >
      {children}
    </CollegeContext.Provider>
  );
};

export const useCollege = () => {
  const context = useContext(CollegeContext);
  if (!context) {
    throw new Error('useCollege must be used within a CollegeProvider');
  }
  return context;
};
