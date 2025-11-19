'use client'

import React, { useState, useMemo } from 'react';
import { AlertCircle, TrendingDown, TrendingUp, Users, Bell, BookOpen, Award, ChevronRight, Calendar, MessageSquare, BarChart3, User } from 'lucide-react';

// TypeScript Data Models
interface Student {
  id: string;
  name: string;
  classLevel: 'P6' | 'S3' | 'S6';
  parentPhone: string;
  parentName: string;
  subjects: string[];
}

interface MarksEntry {
  id: string;
  studentId: string;
  subject: string;
  score: number;
  maxScore: number;
  examType: 'Quiz' | 'Test' | 'Exam';
  date: string;
  term: number;
}

interface RiskFlag {
  studentId: string;
  severity: 'critical' | 'warning' | 'improving' | 'stable';
  flags: string[];
  subjects: string[];
  recommendedAction: string;
}

interface SupportGroup {
  id: string;
  subject: string;
  mentor: string;
  mentees: string[];
  schedule: string;
  status: 'active' | 'pending';
}

// Sample Rwandan Students Data
const sampleStudents: Student[] = [
  { id: 's1', name: 'Samuel Mugisha', classLevel: 'S3', parentPhone: '+250788123456', parentName: 'Marie Mugisha', subjects: ['Mathematics', 'Physics', 'Chemistry'] },
  { id: 's2', name: 'Grace Uwase', classLevel: 'S3', parentPhone: '+250788234567', parentName: 'Jean Uwase', subjects: ['Mathematics', 'Physics', 'Chemistry'] },
  { id: 's3', name: 'Emmanuel Nkusi', classLevel: 'S3', parentPhone: '+250788345678', parentName: 'Claire Nkusi', subjects: ['Mathematics', 'Physics', 'Chemistry'] },
  { id: 's4', name: 'Peace Ingabire', classLevel: 'S3', parentPhone: '+250788456789', parentName: 'David Ingabire', subjects: ['Mathematics', 'Physics', 'Chemistry'] },
  { id: 's5', name: 'Eric Habimana', classLevel: 'S3', parentPhone: '+250788567890', parentName: 'Rose Habimana', subjects: ['Mathematics', 'Physics', 'Chemistry'] },
];

// Sample Marks Data (showing declining performance for Samuel)
const sampleMarks: MarksEntry[] = [
  // Samuel - Declining
  { id: 'm1', studentId: 's1', subject: 'Mathematics', score: 72, maxScore: 100, examType: 'Test', date: '2025-09-15', term: 1 },
  { id: 'm2', studentId: 's1', subject: 'Mathematics', score: 58, maxScore: 100, examType: 'Test', date: '2025-10-10', term: 2 },
  { id: 'm3', studentId: 's1', subject: 'Mathematics', score: 45, maxScore: 100, examType: 'Exam', date: '2025-11-05', term: 2 },
  
  // Grace - Strong performer
  { id: 'm4', studentId: 's2', subject: 'Mathematics', score: 88, maxScore: 100, examType: 'Test', date: '2025-09-15', term: 1 },
  { id: 'm5', studentId: 's2', subject: 'Mathematics', score: 92, maxScore: 100, examType: 'Test', date: '2025-10-10', term: 2 },
  { id: 'm6', studentId: 's2', subject: 'Mathematics', score: 90, maxScore: 100, examType: 'Exam', date: '2025-11-05', term: 2 },
  
  // Emmanuel - Improving
  { id: 'm7', studentId: 's3', subject: 'Mathematics', score: 55, maxScore: 100, examType: 'Test', date: '2025-09-15', term: 1 },
  { id: 'm8', studentId: 's3', subject: 'Mathematics', score: 62, maxScore: 100, examType: 'Test', date: '2025-10-10', term: 2 },
  { id: 'm9', studentId: 's3', subject: 'Mathematics', score: 68, maxScore: 100, examType: 'Exam', date: '2025-11-05', term: 2 },
];

// Early Warning Engine
const analyzeStudentRisk = (studentId: string, marks: MarksEntry[]): RiskFlag => {
  const studentMarks = marks.filter(m => m.studentId === studentId).sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  if (studentMarks.length < 2) {
    return { studentId, severity: 'stable', flags: [], subjects: [], recommendedAction: 'Continue monitoring' };
  }
  
  const flags: string[] = [];
  const subjects = new Set<string>();
  const severityLevels: RiskFlag['severity'][] = [];
  
  // Group by subject
  const subjectGroups = studentMarks.reduce((acc, mark) => {
    if (!acc[mark.subject]) acc[mark.subject] = [];
    acc[mark.subject].push(mark);
    return acc;
  }, {} as Record<string, MarksEntry[]>);
  
  Object.entries(subjectGroups).forEach(([subject, marks]) => {
    if (marks.length < 2) return;
    
    const recent = marks.slice(-2);
    const drop = ((recent[0].score / recent[0].maxScore) - (recent[1].score / recent[1].maxScore)) * 100;
    const latestPercent = (recent[1].score / recent[1].maxScore) * 100;
    
    // Check for declining performance
    if (drop >= 15) {
      flags.push(`${subject}: Dropped ${Math.round(drop)}% - Critical`);
      subjects.add(subject);
      severityLevels.push('critical');
    } else if (drop >= 10) {
      flags.push(`${subject}: Declining ${Math.round(drop)}%`);
      subjects.add(subject);
      severityLevels.push('warning');
    }
    
    // Check for low scores
    if (latestPercent < 50) {
      flags.push(`${subject}: Below 50% (${Math.round(latestPercent)}%)`);
      subjects.add(subject);
      severityLevels.push('warning');
    }
    
    // Check for improvement
    if (drop < -10) {
      flags.push(`${subject}: Improving +${Math.abs(Math.round(drop))}%`);
      subjects.add(subject);
      severityLevels.push('improving');
    }
  });
  
  // Determine highest severity
  const severity: RiskFlag['severity'] = 
    severityLevels.includes('critical') ? 'critical' :
    severityLevels.includes('warning') ? 'warning' :
    severityLevels.includes('improving') ? 'improving' :
    'stable';
  
  const recommendedAction = severity === 'critical' 
    ? 'Immediate parent contact + peer support group'
    : severity === 'warning'
    ? 'Schedule intervention + assign peer mentor'
    : severity === 'improving'
    ? 'Continue support and monitor progress'
    : 'Keep monitoring performance';
  
  return {
    studentId,
    severity,
    flags: flags.length > 0 ? flags : ['Performance stable'],
    subjects: Array.from(subjects),
    recommendedAction
  };
};

// Peer Matching Engine
const generateSupportGroups = (students: Student[], marks: MarksEntry[], subject: string): SupportGroup[] => {
  const studentPerformance = students.map(student => {
    const studentMarks = marks.filter(m => m.studentId === student.id && m.subject === subject);
    const avgScore = studentMarks.length > 0
      ? studentMarks.reduce((sum, m) => sum + (m.score / m.maxScore), 0) / studentMarks.length * 100
      : 0;
    return { student, avgScore };
  }).sort((a, b) => b.avgScore - a.avgScore);
  
  const mentors = studentPerformance.filter(s => s.avgScore >= 80).slice(0, 2);
  const needsSupport = studentPerformance.filter(s => s.avgScore < 60);
  
  return mentors.map((mentor, idx) => ({
    id: `sg-${subject}-${idx}`,
    subject,
    mentor: mentor.student.name,
    mentees: needsSupport.slice(idx * 2, (idx + 1) * 2).map(s => s.student.name),
    schedule: idx === 0 ? 'Mon & Wed 3-4pm' : 'Tue & Thu 3-4pm',
    status: 'active' as const
  })).filter(g => g.mentees.length > 0);
};

const StudentProgressPlatform = () => {
  const [activeView, setActiveView] = useState<'teacher' | 'student' | 'parent'>('teacher');
  const [selectedStudent, setSelectedStudent] = useState<string>('s1');
  
  // Calculate analytics
  const riskAnalysis = useMemo(() => 
    sampleStudents.map(s => analyzeStudentRisk(s.id, sampleMarks)),
    []
  );
  
  const supportGroups = useMemo(() => 
    generateSupportGroups(sampleStudents, sampleMarks, 'Mathematics'),
    []
  );
  
  const criticalCount = riskAnalysis.filter(r => r.severity === 'critical').length;
  const warningCount = riskAnalysis.filter(r => r.severity === 'warning').length;
  
  const getRiskColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 border-red-500 text-red-900';
      case 'warning': return 'bg-amber-100 border-amber-500 text-amber-900';
      case 'improving': return 'bg-blue-100 border-blue-500 text-blue-900';
      default: return 'bg-green-100 border-green-500 text-green-900';
    }
  };
  
  const getRiskIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'warning': return <TrendingDown className="w-5 h-5 text-amber-600" />;
      case 'improving': return <TrendingUp className="w-5 h-5 text-blue-600" />;
      default: return <Award className="w-5 h-5 text-green-600" />;
    }
  };
  
  const currentStudent = sampleStudents.find(s => s.id === selectedStudent);
  const currentRisk = riskAnalysis.find(r => r.studentId === selectedStudent);
  const studentMarks = sampleMarks.filter(m => m.studentId === selectedStudent);

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-linear-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Student Progress Platform</h1>
                <p className="text-sm text-gray-600">GS Kagoma - S3 Mathematics</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveView('teacher')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  activeView === 'teacher' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Teacher
              </button>
              <button
                onClick={() => setActiveView('student')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  activeView === 'student' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Student
              </button>
              <button
                onClick={() => setActiveView('parent')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  activeView === 'parent' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Parent
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Teacher View */}
        {activeView === 'teacher' && (
          <div className="space-y-6">
            {/* Alert Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Critical Risk</p>
                    <p className="text-3xl font-bold text-red-600">{criticalCount}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Needs Attention</p>
                    <p className="text-3xl font-bold text-amber-600">{warningCount}</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                    <TrendingDown className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Support Groups</p>
                    <p className="text-3xl font-bold text-blue-600">{supportGroups.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Notifications Sent</p>
                    <p className="text-3xl font-bold text-green-600">12</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Bell className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Early Warning System */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-linear-to-r from-red-600 to-orange-600 px-6 py-4">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <AlertCircle className="w-6 h-6 mr-2" />
                  Early Warning System - Students at Risk
                </h2>
              </div>
              
              <div className="p-6 space-y-4">
                {riskAnalysis
                  .filter(r => r.severity === 'critical' || r.severity === 'warning')
                  .map(risk => {
                    const student = sampleStudents.find(s => s.id === risk.studentId);
                    return (
                      <div 
                        key={risk.studentId}
                        className={`border-l-4 rounded-lg p-4 ${getRiskColor(risk.severity)} cursor-pointer hover:shadow-md transition`}
                        onClick={() => setSelectedStudent(risk.studentId)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3">
                            {getRiskIcon(risk.severity)}
                            <div className="flex-1">
                              <h3 className="font-bold text-lg">{student?.name}</h3>
                              <p className="text-sm opacity-80">{student?.classLevel} - {student?.parentName}</p>
                              <div className="mt-2 space-y-1">
                                {risk.flags.map((flag, idx) => (
                                  <div key={idx} className="text-sm font-medium">• {flag}</div>
                                ))}
                              </div>
                              <div className="mt-3 bg-white bg-opacity-50 rounded-lg p-3">
                                <p className="text-sm font-semibold">Recommended Action:</p>
                                <p className="text-sm">{risk.recommendedAction}</p>
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 opacity-50" />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Peer Support Groups */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-linear-to-r from-blue-600 to-purple-600 px-6 py-4">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <Users className="w-6 h-6 mr-2" />
                  Auto-Generated Peer Support Groups
                </h2>
              </div>
              
              <div className="p-6 space-y-4">
                {supportGroups.map(group => (
                  <div key={group.id} className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <Award className="w-5 h-5 text-blue-600" />
                          <h3 className="font-bold text-lg text-blue-900">{group.subject}</h3>
                        </div>
                        <p className="text-sm text-blue-700 mb-2">
                          <span className="font-semibold">Mentor:</span> {group.mentor}
                        </p>
                        <p className="text-sm text-blue-700 mb-2">
                          <span className="font-semibold">Mentees:</span> {group.mentees.join(', ')}
                        </p>
                        <div className="flex items-center space-x-2 mt-3">
                          <Calendar className="w-4 h-4 text-blue-600" />
                          <span className="text-sm text-blue-700">{group.schedule}</span>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                        {group.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Student View */}
        {activeView === 'student' && currentStudent && currentRisk && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-16 h-16 bg-linear-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{currentStudent.name}</h2>
                  <p className="text-gray-600">{currentStudent.classLevel}</p>
                </div>
              </div>

              {/* Performance Status */}
              <div className={`border-l-4 rounded-lg p-4 mb-6 ${getRiskColor(currentRisk.severity)}`}>
                <div className="flex items-center space-x-2 mb-2">
                  {getRiskIcon(currentRisk.severity)}
                  <h3 className="font-bold text-lg">Current Status: {currentRisk.severity.toUpperCase()}</h3>
                </div>
                <div className="space-y-1">
                  {currentRisk.flags.map((flag, idx) => (
                    <p key={idx} className="text-sm">• {flag}</p>
                  ))}
                </div>
              </div>

              {/* Progress Timeline */}
              <div>
                <h3 className="font-bold text-lg mb-4 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Mathematics Progress
                </h3>
                <div className="space-y-3">
                  {studentMarks.map((mark) => {
                    const percentage = Math.round((mark.score / mark.maxScore) * 100);
                    return (
                      <div key={mark.id} className="flex items-center space-x-4">
                        <span className="text-sm text-gray-600 w-24">{mark.date}</span>
                        <div className="flex-1">
                          <div className="h-8 bg-gray-200 rounded-lg overflow-hidden">
                            <div 
                              className={`h-full flex items-center justify-end pr-2 text-white text-sm font-semibold transition-all ${
                                percentage >= 70 ? 'bg-green-500' : percentage >= 50 ? 'bg-amber-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${percentage}%` }}
                            >
                              {percentage}%
                            </div>
                          </div>
                        </div>
                        <span className="text-sm font-semibold w-20">{mark.score}/{mark.maxScore}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Support Group Assignment */}
              {supportGroups.some(g => g.mentees.includes(currentStudent.name)) && (
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-bold text-blue-900 mb-2 flex items-center">
                    <Users className="w-5 h-5 mr-2" />
                    Your Peer Support Group
                  </h3>
                  {supportGroups
                    .filter(g => g.mentees.includes(currentStudent.name))
                    .map(group => (
                      <div key={group.id}>
                        <p className="text-sm text-blue-700">
                          <span className="font-semibold">Mentor:</span> {group.mentor}
                        </p>
                        <p className="text-sm text-blue-700">
                          <span className="font-semibold">Schedule:</span> {group.schedule}
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Parent View */}
        {activeView === 'parent' && currentStudent && currentRisk && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Weekly Parent Report</h2>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-600 mb-2">Parent: {currentStudent.parentName}</p>
                <p className="text-sm text-gray-600 mb-2">Phone: {currentStudent.parentPhone}</p>
                <p className="text-sm text-gray-600">Student: {currentStudent.name} - {currentStudent.classLevel}</p>
              </div>

              {/* SMS Preview */}
              <div className="border-2 border-green-500 rounded-lg p-4 bg-green-50 mb-6">
                <div className="flex items-center space-x-2 mb-3">
                  <MessageSquare className="w-5 h-5 text-green-600" />
                  <h3 className="font-bold text-green-900">SMS Notification</h3>
                </div>
                <p className="text-sm text-gray-800 font-mono">
                  Dear {currentStudent.parentName}, {currentStudent.name}'s recent performance in Mathematics has declined from 72% to 45%. 
                  {currentRisk.severity === 'critical' && ' URGENT: Teacher intervention scheduled. Please contact school.'}
                  {' '}Assigned to peer support group. - GS Kagoma
                </p>
              </div>

              {/* Performance Summary */}
              <div className={`border-l-4 rounded-lg p-4 ${getRiskColor(currentRisk.severity)}`}>
                <h3 className="font-bold text-lg mb-3">Performance Alert</h3>
                <div className="space-y-2">
                  {currentRisk.flags.map((flag, idx) => (
                    <p key={idx} className="text-sm">• {flag}</p>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-gray-300">
                  <p className="text-sm font-semibold">School Action:</p>
                  <p className="text-sm">{currentRisk.recommendedAction}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-12 bg-white border-t border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-600">
          <p className="font-semibold text-gray-900 mb-2">🎓 Student Progress & Support Platform</p>
          <p>Empowering Rwandan Schools - Built for Candidate Classes (P6, S3, S6)</p>
        </div>
      </footer>
    </div>
  );
};

export default StudentProgressPlatform;