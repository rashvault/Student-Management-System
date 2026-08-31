export type Department =
  | 'Computer Science & Engineering'
  | 'Electronics & Communication'
  | 'Information Technology'
  | 'Mechanical Engineering'
  | 'Electrical & Electronics'
  | 'Commerce & Management'
  | 'B.Sc Computer Science';

export type Degree =
  | 'B.Tech / B.E.'
  | 'B.Sc'
  | 'B.Com'
  | 'BCA'
  | 'M.Tech / M.E.';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type Quota = 'Merit / State Counseling' | 'Management' | 'Govt Reserved' | 'Sports / NRI';

export type Category = 'General' | 'OBC-NCL' | 'SC' | 'ST' | 'EWS';

export type Gender = 'Male' | 'Female' | 'Other';

export type HostelStatus = 'Hosteller' | 'Day Scholar';

export type StudentStatus = 'Active' | 'Detained' | 'Alumni' | 'Suspended';

export interface Student {
  id: string;
  rollNo: string; // e.g. 21BCSE042
  usn: string; // University Seat Number e.g. 1MS21CS042
  name: string;
  email: string;
  phone: string;
  dob: string; // YYYY-MM-DD
  gender: Gender;
  bloodGroup: BloodGroup;
  department: Department;
  degree: Degree;
  currentSemester: number; // 1-8
  section: 'A' | 'B' | 'C';
  batch: string; // e.g. 2021-2025
  quota: Quota;
  category: Category;
  admissionYear: number;
  fatherName: string;
  motherName: string;
  guardianPhone: string;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  hostelStatus: HostelStatus;
  roomNo?: string;
  mentorName: string;
  status: StudentStatus;
  avatarSeed?: string;
}

export type SubjectType = 'Theory' | 'Lab / Practical' | 'Elective' | 'Project';

export interface Subject {
  code: string; // e.g. CS501
  name: string;
  department: Department;
  semester: number;
  credits: number;
  type: SubjectType;
  maxCie: number; // e.g. 40
  maxSee: number; // e.g. 60
  minPassPercentage: number; // e.g. 40
}

export type LetterGrade = 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'P' | 'F' | 'Ab';

export interface StudentMark {
  id: string;
  studentId: string;
  subjectCode: string;
  semester: number;
  cie1: number; // Continuous Internal Eval 1 (out of 20)
  cie2: number; // Continuous Internal Eval 2 (out of 20)
  assignment: number; // Quiz/Assignment (out of 10)
  internalTotal: number; // Normalized to Subject's maxCie (e.g. 40 or 50)
  seeMarks: number; // Semester End Exam (out of Subject's maxSee e.g. 60 or 100)
  totalMarks: number; // Total / 100
  letterGrade: LetterGrade;
  gradePoint: number; // 0 to 10
  result: 'Pass' | 'Fail' | 'Backlog' | 'Absent';
}

export type AttendanceStatus = 'Present' | 'Absent' | 'OnDuty' | 'Medical';

export interface DailyAttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  subjectCode: string;
  semester: number;
  section: 'A' | 'B' | 'C';
  department: Department;
  period: number; // 1-7
  records: {
    studentId: string;
    status: AttendanceStatus;
  }[];
}

export interface StudentAttendanceSummary {
  studentId: string;
  subjectCode: string;
  totalHeld: number;
  attended: number;
  onDuty: number;
  medical: number;
  percentage: number;
  effectivePercentage: number; // Attended + OD
  status: 'Safe' | 'Condonation' | 'Shortage';
  canBunk: number;
  classesToAttend: number;
}

export interface SemesterSGPARecord {
  semester: number;
  sgpa: number;
  creditsRegistered: number;
  creditsEarned: number;
  totalMarksObtained: number;
  maxMarksTotal: number;
  percentage: number;
  hasBacklogs: boolean;
  backlogsCount: number;
}

export interface StudentFullAcademicReport {
  student: Student;
  currentCgpa: number;
  totalCreditsEarned: number;
  totalCreditsRequired: number;
  overallAttendancePercentage: number;
  semesters: SemesterSGPARecord[];
  currentMarks: StudentMark[];
  currentAttendance: StudentAttendanceSummary[];
}
