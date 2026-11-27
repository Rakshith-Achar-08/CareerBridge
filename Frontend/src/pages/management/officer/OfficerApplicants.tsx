import { useState, useMemo } from 'react';
import { applicationService } from '../../../services/applicationService';
import { recruitmentService } from '../../../services/recruitmentService';
import { studentService } from '../../../services/studentService';
import { companyService } from '../../../services/companyService';
import { departmentService } from '../../../services/departmentService';
import { eligibilityService } from '../../../services/eligibilityService';
import { resumeService } from '../../../services/resumeService';
import { PageHeader, EmptyState, Toast } from '../../../components/common/UI';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatDate } from '../../../utils';
import type { ApplicationStatus } from '../../../types';

export default function OfficerApplicants() {
  const [, setVersion] = useState(0);
  const [driveFilter, setDriveFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ApplicationStatus>('ALL');
  const [search, setSearch] = useState('');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const drives = recruitmentService.getAllDrives();
  const departments = departmentService.getDepartments();
  const allApps = applicationService.getAllApplications();

  const rows = useMemo(() => {
    return allApps
      .map(app => {
        const student = studentService.getStudentById(app.studentId);
        const drive = recruitmentService.getDriveById(app.driveId);
        const company = drive ? companyService.getCompanyById(drive.companyId) : null;
        return { app, student, drive, company };
      })
      .filter(r => r.student && r.drive)
      .filter(r => driveFilter === 'ALL' || r.app.driveId === driveFilter)
      .filter(r => deptFilter === 'ALL' || r.student!.departmentId === deptFilter)
      .filter(r => statusFilter === 'ALL' || r.app.status === statusFilter)
      .filter(r => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          r.student!.name.toLowerCase().includes(q) ||
          r.student!.registrationNumber.toLowerCase().includes(q) ||
          (r.company?.name.toLowerCase().includes(q) ?? false) ||
          r.drive!.jobTitle.toLowerCase().includes(q)
        );
      });
  }, [allApps, driveFilter, deptFilter, statusFilter, search]);

  const selectedRow = rows.find(r => r.app.id === selectedAppId) ?? null;
  const selectedElig = selectedRow
    ? eligibilityService.checkEligibility(selectedRow.student!.id, selectedRow.drive!.id)
    : null;
  const selectedMatch = selectedRow
    ? eligibilityService.getSkillMatch(selectedRow.student!.skills, selectedRow.drive!.id)
    : null;
  const selectedResume = selectedRow ? resumeService.getResumeByStudent(selectedRow.student!.id) : null;

  const handleSelectRow = (appId: string, currentNote?: string) => {
    setSelectedAppId(appId);
    setNoteText(currentNote ?? '');
  };

  const handleSaveNote = () => {
    if (!selectedRow) return;
    applicationService.updateNote(selectedRow.app.id, noteText.trim());
    setVersion(v => v + 1);
    setToast('Internal review note saved.');
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Management Portal · Applicants"
        title="Applicant Review"
        description="Search and inspect applicants across drives, verify academic eligibility reasons, review resume skill alignment, and add internal notes."
      />

      {/* Filters */}
      <div className="bg-white border border-[#E4E4E7] rounded p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search student, reg no., company..."
          className="h-9 px-3 border border-[#D4D4D8] rounded text-xs focus:outline-none focus:border-[#111]"
        />
        <select value={driveFilter} onChange={e => setDriveFilter(e.target.value)} className="h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white">
          <option value="ALL">All Drives</option>
          {drives.map(d => {
            const co = companyService.getCompanyById(d.companyId);
            return <option key={d.id} value={d.id}>{co?.name} — {d.jobTitle}</option>;
          })}
        </select>
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} className="h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white">
          <option value="ALL">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.code} — {d.name}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as 'ALL' | ApplicationStatus)} className="h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white">
          <option value="ALL">All Statuses</option>
          {['APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'ASSESSMENT', 'INTERVIEW', 'SELECTED', 'OFFERED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table */}
        <div className="lg:col-span-2">
          {rows.length === 0 ? (
            <EmptyState message="No applications match these filters" />
          ) : (
            <div className="bg-white border border-[#E4E4E7] rounded overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F4F4F5] border-b border-[#E4E4E7]">
                      <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Applicant</th>
                      <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Drive</th>
                      <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">CGPA</th>
                      <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Match</th>
                      <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(({ app, student, drive, company }) => {
                      const match = eligibilityService.getSkillMatch(student!.skills, drive!.id);
                      const dept = departments.find(d => d.id === student!.departmentId);
                      return (
                        <tr
                          key={app.id}
                          onClick={() => handleSelectRow(app.id, app.officerNote)}
                          className={`border-b border-[#E4E4E7] last:border-b-0 cursor-pointer transition-colors ${
                            selectedAppId === app.id ? 'bg-[#F4F4F5]' : 'hover:bg-[#F4F4F5]/60'
                          }`}
                        >
                          <td className="p-3">
                            <div className="text-xs font-bold text-[#111]">{student!.name}</div>
                            <div className="font-mono text-[9px] text-[#52525B]">
                              {student!.registrationNumber} · {dept?.code}
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="text-xs font-semibold text-[#111]">{drive!.jobTitle}</div>
                            <div className="font-mono text-[9px] text-[#52525B]">{company?.name}</div>
                          </td>
                          <td className="p-3 font-mono text-xs font-bold">{student!.cgpa.toFixed(2)}</td>
                          <td className="p-3 font-mono text-xs">{match.matchScore}%</td>
                          <td className="p-3"><StatusBadge status={app.status} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Detail Inspector */}
        <div className="bg-white border border-[#E4E4E7] rounded p-6 h-fit">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
            Applicant Inspection
          </div>
          {!selectedRow ? (
            <div className="text-xs text-[#52525B]">Select an applicant row to view eligibility details, resume insights, and add notes.</div>
          ) : (
            <div className="space-y-5">
              <div>
                <div className="text-sm font-bold text-[#111]">{selectedRow.student!.name}</div>
                <div className="font-mono text-[9px] text-[#52525B] mt-0.5">
                  {selectedRow.student!.registrationNumber} · Applied {formatDate(selectedRow.app.appliedAt)}
                </div>
              </div>

              {/* Eligibility */}
              <div className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded space-y-1.5">
                <div className="font-mono text-[9px] font-bold uppercase text-[#111]">
                  Academic Eligibility: {selectedElig?.eligible ? 'MEETS ALL CRITERIA' : 'INELIGIBLE'}
                </div>
                {selectedElig?.reasons.map(r => (
                  <div key={r.criterion} className="text-[11px] text-[#52525B]">
                    <span className={r.met ? 'text-[#111] font-bold' : 'text-red-600 font-bold'}>{r.met ? '✓' : '✕'}</span> {r.detail}
                  </div>
                ))}
              </div>

              {/* Resume & Skill Match */}
              <div className="p-3 border border-[#E4E4E7] rounded space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-[9px] font-bold uppercase text-[#52525B]">Simulated Skill Match</span>
                  <span className="font-mono text-xs font-bold">{selectedMatch?.matchScore}%</span>
                </div>
                <div className="font-mono text-[9px] text-[#52525B]">
                  Resume: {selectedResume ? selectedResume.fileName : 'Profile skills only'}
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {selectedMatch?.matchedSkills.map(s => (
                    <span key={s} className="px-1.5 py-0.5 bg-[#111] text-white font-mono text-[8px] rounded">{s}</span>
                  ))}
                  {selectedMatch?.missingSkills.map(s => (
                    <span key={s} className="px-1.5 py-0.5 bg-[#F4F4F5] border border-[#D4D4D8] text-[#52525B] font-mono text-[8px] rounded">− {s}</span>
                  ))}
                </div>
              </div>

              {/* Internal Review Note */}
              <div>
                <label className="block font-mono text-[9px] font-bold uppercase text-[#52525B] mb-1.5">
                  Internal Placement Note
                </label>
                <textarea
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  rows={3}
                  placeholder="Add internal coordination notes..."
                  className="w-full p-2.5 border border-[#D4D4D8] rounded text-xs focus:outline-none focus:border-[#111]"
                />
                <button
                  onClick={handleSaveNote}
                  className="mt-2 w-full py-2 bg-[#111] text-white font-mono text-[9px] font-bold uppercase rounded hover:bg-[#27272A]"
                >
                  Save Note
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
