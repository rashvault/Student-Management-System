import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, AlertCircle } from 'lucide-react';
import { useCollege } from '../context/CollegeContext';
import {
  Student,
  Department,
  Degree,
  BloodGroup,
  Quota,
  Category,
  Gender,
  HostelStatus,
} from '../types';

interface AddEditStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentToEdit?: Student | null;
}

export const AddEditStudentModal: React.FC<AddEditStudentModalProps> = ({
  isOpen,
  onClose,
  studentToEdit,
}) => {
  const { departments, addStudent, updateStudent } = useCollege();

  const [formData, setFormData] = useState({
    rollNo: '',
    usn: '',
    name: '',
    email: '',
    phone: '',
    dob: '2004-05-15',
    gender: 'Male' as Gender,
    bloodGroup: 'O+' as BloodGroup,
    department: 'Computer Science & Engineering' as Department,
    degree: 'B.Tech / B.E.' as Degree,
    currentSemester: 5,
    section: 'A' as 'A' | 'B' | 'C',
    batch: '2022-2026',
    quota: 'Merit / State Counseling' as Quota,
    category: 'General' as Category,
    admissionYear: 2022,
    fatherName: '',
    motherName: '',
    guardianPhone: '',
    street: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560001',
    hostelStatus: 'Day Scholar' as HostelStatus,
    roomNo: '',
    mentorName: 'Dr. K. S. Venkatesh (Professor, CSE)',
    status: 'Active' as const,
  });

  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (studentToEdit) {
      setFormData({
        rollNo: studentToEdit.rollNo,
        usn: studentToEdit.usn,
        name: studentToEdit.name,
        email: studentToEdit.email,
        phone: studentToEdit.phone,
        dob: studentToEdit.dob,
        gender: studentToEdit.gender,
        bloodGroup: studentToEdit.bloodGroup,
        department: studentToEdit.department,
        degree: studentToEdit.degree,
        currentSemester: studentToEdit.currentSemester,
        section: studentToEdit.section,
        batch: studentToEdit.batch,
        quota: studentToEdit.quota,
        category: studentToEdit.category,
        admissionYear: studentToEdit.admissionYear,
        fatherName: studentToEdit.fatherName,
        motherName: studentToEdit.motherName,
        guardianPhone: studentToEdit.guardianPhone,
        street: studentToEdit.address.street,
        city: studentToEdit.address.city,
        state: studentToEdit.address.state,
        pincode: studentToEdit.address.pincode,
        hostelStatus: studentToEdit.hostelStatus,
        roomNo: studentToEdit.roomNo || '',
        mentorName: studentToEdit.mentorName,
        status: studentToEdit.status,
      });
    } else {
      // Defaults for new student
      setFormData({
        rollNo: `22BCSE0${Math.floor(10 + Math.random() * 89)}`,
        usn: `1MS22CS${Math.floor(100 + Math.random() * 899)}`,
        name: '',
        email: '',
        phone: '+91 98',
        dob: '2004-06-12',
        gender: 'Male',
        bloodGroup: 'B+',
        department: departments[0] || 'Computer Science & Engineering',
        degree: 'B.Tech / B.E.',
        currentSemester: 5,
        section: 'A',
        batch: '2022-2026',
        quota: 'Merit / State Counseling',
        category: 'General',
        admissionYear: 2022,
        fatherName: '',
        motherName: '',
        guardianPhone: '+91 98',
        street: 'MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
        hostelStatus: 'Day Scholar',
        roomNo: '',
        mentorName: 'Prof. Geetha Narayanan',
        status: 'Active',
      });
    }
    setErrorMsg('');
  }, [studentToEdit, isOpen, departments]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorMsg('Full Student Name is required.');
      return;
    }
    if (!formData.rollNo.trim() || !formData.usn.trim()) {
      setErrorMsg('College Roll No and University Seat Number (USN) are mandatory.');
      return;
    }

    const payload = {
      rollNo: formData.rollNo.toUpperCase().trim(),
      usn: formData.usn.toUpperCase().trim(),
      name: formData.name.trim(),
      email: formData.email.trim() || `${formData.name.toLowerCase().replace(/\s+/g, '.') || 'student'}@collegemail.edu.in`,
      phone: formData.phone.trim(),
      dob: formData.dob,
      gender: formData.gender,
      bloodGroup: formData.bloodGroup,
      department: formData.department,
      degree: formData.degree,
      currentSemester: Number(formData.currentSemester),
      section: formData.section,
      batch: formData.batch,
      quota: formData.quota,
      category: formData.category,
      admissionYear: Number(formData.admissionYear),
      fatherName: formData.fatherName,
      motherName: formData.motherName,
      guardianPhone: formData.guardianPhone,
      address: {
        street: formData.street,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
      },
      hostelStatus: formData.hostelStatus,
      roomNo: formData.hostelStatus === 'Hosteller' ? formData.roomNo : undefined,
      mentorName: formData.mentorName,
      status: formData.status,
    };

    if (studentToEdit) {
      updateStudent({
        ...payload,
        id: studentToEdit.id,
      });
    } else {
      addStudent(payload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-indigo-900 text-white flex items-center justify-between border-b border-indigo-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-400/20 border border-indigo-300/30 flex items-center justify-center text-indigo-200">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base">
                {studentToEdit ? 'Edit Student Profile & Dossier' : 'Admit New Student (Indian Board Format)'}
              </h3>
              <p className="text-xs text-indigo-200">
                Mandatory University Seat Number (USN), Academic Details & Guardian Information
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-indigo-300 hover:text-white hover:bg-indigo-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Academic & University Registration */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-100 pb-1.5 text-indigo-700">
              1. Institutional Identity & Registration
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Full Name (as per 10th / 12th Marks Card) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sneha Kumari Patel"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  College Roll No *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 22BCSE042"
                  value={formData.rollNo}
                  onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono font-semibold focus:ring-2 focus:ring-indigo-500 outline-none uppercase"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  University Seat No (USN / Reg No) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1MS22CS042"
                  value={formData.usn}
                  onChange={(e) => setFormData({ ...formData, usn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono font-semibold focus:ring-2 focus:ring-indigo-500 outline-none uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Department / Branch</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value as Department })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Degree Program</label>
                <select
                  value={formData.degree}
                  onChange={(e) => setFormData({ ...formData, degree: e.target.value as Degree })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white outline-none"
                >
                  <option value="B.Tech / B.E.">B.Tech / B.E.</option>
                  <option value="B.Sc">B.Sc</option>
                  <option value="B.Com">B.Com</option>
                  <option value="BCA">BCA</option>
                  <option value="M.Tech / M.E.">M.Tech / M.E.</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Current Semester</label>
                <select
                  value={formData.currentSemester}
                  onChange={(e) => setFormData({ ...formData, currentSemester: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white outline-none font-semibold"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Section</label>
                <select
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value as 'A' | 'B' | 'C' })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white outline-none font-semibold"
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Admission Batch</label>
                <input
                  type="text"
                  placeholder="2022-2026"
                  value={formData.batch}
                  onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Admission Quota</label>
                <select
                  value={formData.quota}
                  onChange={(e) => setFormData({ ...formData, quota: e.target.value as Quota })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white outline-none"
                >
                  <option value="Merit / State Counseling">Merit / State Counseling (KEA/CET/TNEA/MHT-CET)</option>
                  <option value="Management">Management Quota</option>
                  <option value="Govt Reserved">Govt Sponsored / Reserved</option>
                  <option value="Sports / NRI">Sports / NRI Quota</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Social Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as Category })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white outline-none font-medium"
                >
                  <option value="General">General / Open (GM)</option>
                  <option value="OBC-NCL">OBC-NCL (2A/2B/3A/3B)</option>
                  <option value="SC">Scheduled Caste (SC)</option>
                  <option value="ST">Scheduled Tribe (ST)</option>
                  <option value="EWS">Economically Weaker Section (EWS)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Personal & Contact Details */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-100 pb-1.5 text-indigo-700">
              2. Personal & Demographic Information
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dob}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value as Gender })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Blood Group</label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value as BloodGroup })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white font-mono font-bold outline-none"
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Student Contact No</label>
                <input
                  type="text"
                  placeholder="+91 98450 00000"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Official College Email</label>
                <input
                  type="email"
                  placeholder="student@collegemail.edu.in"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Faculty Advisor / Mentor Assigned</label>
                <input
                  type="text"
                  placeholder="Dr. K. S. Venkatesh (Professor, CSE)"
                  value={formData.mentorName}
                  onChange={(e) => setFormData({ ...formData, mentorName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Guardian & Hostel Details */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-100 pb-1.5 text-indigo-700">
              3. Parent / Guardian & Accommodation
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Father / Primary Guardian</label>
                <input
                  type="text"
                  placeholder="Dr. Rajesh Sharma"
                  value={formData.fatherName}
                  onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Mother Name</label>
                <input
                  type="text"
                  placeholder="Sunita Sharma"
                  value={formData.motherName}
                  onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Guardian Emergency Phone *</label>
                <input
                  type="text"
                  placeholder="+91 98450 99881"
                  value={formData.guardianPhone}
                  onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-slate-600 font-semibold mb-1">Permanent Residential Address</label>
                <input
                  type="text"
                  placeholder="42, 4th Cross, Indiranagar"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">City & State</label>
                <input
                  type="text"
                  placeholder="Bengaluru, Karnataka"
                  value={`${formData.city}, ${formData.state}`}
                  onChange={(e) => {
                    const parts = e.target.value.split(',');
                    setFormData({
                      ...formData,
                      city: parts[0]?.trim() || '',
                      state: parts[1]?.trim() || formData.state,
                    });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">PIN Code</label>
                <input
                  type="text"
                  placeholder="560038"
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Accommodation Type</label>
                <select
                  value={formData.hostelStatus}
                  onChange={(e) => setFormData({ ...formData, hostelStatus: e.target.value as HostelStatus })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white outline-none"
                >
                  <option value="Day Scholar">Day Scholar (Local / Commuter)</option>
                  <option value="Hosteller">Hosteller (Campus Resident)</option>
                </select>
              </div>

              {formData.hostelStatus === 'Hosteller' && (
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Hostel Block & Room No</label>
                  <input
                    type="text"
                    placeholder="e.g. Kaveri Hostel - Room 304"
                    value={formData.roomNo}
                    onChange={(e) => setFormData({ ...formData, roomNo: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none font-medium"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Form Actions Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-bold shadow-md transition flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{studentToEdit ? 'Save Profile Changes' : 'Admit & Register Student'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
