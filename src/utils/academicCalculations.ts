import { LetterGrade, StudentMark, Subject } from '../types';

export function calculateGradeAndPoint(
  totalMarks: number,
  seeMarks: number,
  maxSee: number,
  isAbsent: boolean = false
): { letterGrade: LetterGrade; gradePoint: number; result: 'Pass' | 'Fail' | 'Backlog' | 'Absent' } {
  if (isAbsent) {
    return { letterGrade: 'Ab', gradePoint: 0, result: 'Absent' };
  }

  // Minimum passing criterion: 35% in End-Semester Exam AND 40% overall (UGC/AICTE Norm)
  const seePercentage = (seeMarks / (maxSee || 60)) * 100;
  if (seePercentage < 35 || totalMarks < 40) {
    return { letterGrade: 'F', gradePoint: 0, result: 'Fail' };
  }

  if (totalMarks >= 90) return { letterGrade: 'O', gradePoint: 10, result: 'Pass' };
  if (totalMarks >= 80) return { letterGrade: 'A+', gradePoint: 9, result: 'Pass' };
  if (totalMarks >= 70) return { letterGrade: 'A', gradePoint: 8, result: 'Pass' };
  if (totalMarks >= 60) return { letterGrade: 'B+', gradePoint: 7, result: 'Pass' };
  if (totalMarks >= 55) return { letterGrade: 'B', gradePoint: 6, result: 'Pass' };
  if (totalMarks >= 50) return { letterGrade: 'C', gradePoint: 5, result: 'Pass' };
  if (totalMarks >= 40) return { letterGrade: 'P', gradePoint: 4, result: 'Pass' };

  return { letterGrade: 'F', gradePoint: 0, result: 'Fail' };
}

export function computeInternalTotal(
  cie1: number,
  cie2: number,
  assignment: number,
  maxCie: number = 40
): number {
  // Typical model: Best of 2 or average of CIE1 (20) + CIE2 (20) + Assignment (10) normalized to maxCie
  // Standard format: CIE1 (20) + CIE2 (20) / 2 + Assignment (10) -> scaled or direct sum
  const rawSum = (cie1 + cie2) / 2 + assignment; // Out of 30
  const normalized = Math.round((rawSum / 30) * maxCie);
  return Math.min(maxCie, Math.max(0, normalized));
}

export function calculateSGPA(
  marks: StudentMark[],
  subjects: Subject[]
): { sgpa: number; creditsEarned: number; creditsRegistered: number; hasBacklogs: boolean } {
  let totalWeightedGradePoints = 0;
  let totalCreditsRegistered = 0;
  let totalCreditsEarned = 0;
  let hasBacklogs = false;

  marks.forEach((mark) => {
    const subject = subjects.find((s) => s.code === mark.subjectCode);
    const credits = subject ? subject.credits : 3;

    totalCreditsRegistered += credits;
    if (mark.gradePoint > 0 && mark.result === 'Pass') {
      totalCreditsEarned += credits;
      totalWeightedGradePoints += mark.gradePoint * credits;
    } else {
      hasBacklogs = true;
    }
  });

  const sgpa = totalCreditsRegistered > 0 
    ? Number((totalWeightedGradePoints / totalCreditsRegistered).toFixed(2)) 
    : 0;

  return {
    sgpa,
    creditsEarned: totalCreditsEarned,
    creditsRegistered: totalCreditsRegistered,
    hasBacklogs,
  };
}

export function calculateCGPA(semesters: { sgpa: number; creditsEarned: number }[]): number {
  let totalPoints = 0;
  let totalCredits = 0;

  semesters.forEach((sem) => {
    if (sem.creditsEarned > 0) {
      totalPoints += sem.sgpa * sem.creditsEarned;
      totalCredits += sem.creditsEarned;
    }
  });

  return totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0;
}

export function cgpaToPercentage(cgpa: number): number {
  // Standard AICTE / UGC conversion formula: (CGPA - 0.75) * 10
  if (cgpa <= 0) return 0;
  return Number(((cgpa - 0.75) * 10).toFixed(1));
}

export function getGradeClassification(cgpa: number): string {
  if (cgpa >= 8.5) return 'First Class with Distinction (Honours)';
  if (cgpa >= 6.75) return 'First Class';
  if (cgpa >= 5.75) return 'Second Class';
  if (cgpa >= 4.0) return 'Pass Class';
  return 'Fail / Not Qualified';
}

export function calculateAttendanceMetrics(
  attended: number,
  onDuty: number,
  medical: number,
  totalHeld: number
) {
  if (totalHeld === 0) {
    return {
      percentage: 100,
      effectivePercentage: 100,
      status: 'Safe' as const,
      canBunk: 0,
      classesToAttend: 0,
    };
  }

  const effectiveAttended = attended + onDuty;
  const percentage = Number(((attended / totalHeld) * 100).toFixed(1));
  const effectivePercentage = Number(((effectiveAttended / totalHeld) * 100).toFixed(1));

  let status: 'Safe' | 'Condonation' | 'Shortage' = 'Safe';
  if (effectivePercentage < 65) {
    status = 'Shortage';
  } else if (effectivePercentage < 75) {
    status = 'Condonation';
  }

  let canBunk = 0;
  let classesToAttend = 0;

  if (effectivePercentage >= 75) {
    canBunk = Math.max(0, Math.floor((effectiveAttended / 0.75) - totalHeld));
  } else {
    classesToAttend = Math.max(0, Math.ceil((0.75 * totalHeld - effectiveAttended) / 0.25));
  }

  return {
    percentage,
    effectivePercentage,
    status,
    canBunk,
    classesToAttend,
  };
}
