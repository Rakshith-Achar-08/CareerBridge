import { useState } from 'react';
import { applicationService } from '../../../services/applicationService';
import { recruitmentService } from '../../../services/recruitmentService';
import { studentService } from '../../../services/studentService';
import { companyService } from '../../../services/companyService';
import { offerService } from '../../../services/offerService';
import { notificationService } from '../../../services/notificationService';
import { PageHeader, Toast } from '../../../components/common/UI';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { ApplicationTimeline } from '../../../components/common/ApplicationTimeline';
import { formatDate } from '../../../utils';
import type { ApplicationStatus } from '../../../types';

const RECORDABLE_STATUSES: ApplicationStatus[] = [
  'UNDER_REVIEW',
  'SHORTLISTED',
  'ASSESSMENT',
  'INTERVIEW',
  'SELECTED',
  'REJECTED',
];

export default function OfficerResults() {
  const [, setVersion] = useState(0);
  const [driveFilter, setDriveFilter] = useState('ALL');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<ApplicationStatus>('SHORTLISTED');
  const [statusNote, setStatusNote] = useState('');
  const [offerPackage, setOfferPackage] = useState('');
  const [offerRole, setOfferRole] = useState('');
  const [offerDate, setOfferDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const drives = recruitmentService.getAllDrives();
  const apps = applicationService
    .getAllApplications()
    .filter(a => a.status !== 'WITHDRAWN')
    .filter(a => driveFilter === 'ALL' || a.driveId === driveFilter);

  const selectedApp = apps.find(a => a.id === selectedAppId) ?? null;
  const selectedStudent = selectedApp ? studentService.getStudentById(selectedApp.studentId) : null;
  const selectedDrive = selectedApp ? recruitmentService.getDriveById(selectedApp.driveId) : null;
  const selectedCompany = selectedDrive ? companyService.getCompanyById(selectedDrive.companyId) : null;

  const handleSelect = (appId: string) => {
    setSelectedAppId(appId);
    const app = applicationService.getApplicationById(appId);
    const drv = app ? recruitmentService.getDriveById(app.driveId) : null;
    setOfferRole(drv?.jobTitle ?? '');
    setOfferPackage(drv?.ctc ?? '');
    setStatusNote('');
  };

  const handleRecordStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !selectedStudent || !selectedDrive) return;
    const note = statusNote.trim() || `Updated from company feedback: ${newStatus}.`;
    applicationService.updateStatus(selectedApp.id, newStatus, note);

    notificationService.notifyUser({
      userId: selectedStudent.userId,
      title: `Application Update — ${selectedCompany?.name ?? 'Company'}`,
      message: `Your application status for ${selectedDrive.jobTitle} has been updated to ${newStatus} based on company feedback.`,
      type: newStatus === 'INTERVIEW' ? 'INTERVIEW' : 'APPLICATION',
      driveId: selectedDrive.id,
      applicationId: selectedApp.id,
    });

    setStatusNote('');
    setVersion(v => v + 1);
    setToast({ msg: `Recorded ${newStatus} for ${selectedStudent.name} and notified student.`, type: 'success' });
  };

  const handleExtendOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !selectedStudent || !selectedDrive) return;
    if (!offerPackage.trim() || !offerRole.trim()) {
      setToast({ msg: 'Offer package and role are required.', type: 'error' });
      return;
    }
    offerService.extendOffer(selectedApp.id, {
      package: offerPackage.trim(),
      role: offerRole.trim(),
      offerDate: new Date(offerDate).toISOString(),
    });
    notificationService.notifyUser({
      userId: selectedStudent.userId,
      title: `Offer Extended — ${selectedCompany?.name ?? 'Company'}`,
      message: `An offer has been recorded for ${offerRole} (${offerPackage}). Please review and respond in My Applications.`,
      type: 'OFFER',
      driveId: selectedDrive.id,
      applicationId: selectedApp.id,
    });
    setVersion(v => v + 1);
    setToast({ msg: `Recorded company offer for ${selectedStudent.name}.`, type: 'success' });
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Management Portal · Results & Offers"
        title="Results & Offers"
        description="Record shortlists, interview outcomes, selections, rejections, and official offers communicated by recruiting companies."
      />

      <div className="mb-6 p-3.5 bg-[#F4F4F5] border border-[#D4D4D8] rounded font-mono text-[10px] text-[#52525B]">
        DECISION AUTHORITY: Recruiting companies make all hiring decisions. Placement Officers record official results received from the company and notify affected students.
      </div>

      <div className="mb-6 bg-white border border-[#E4E4E7] rounded p-4">
        <label className="block font-mono text-[9px] text-[#52525B] uppercase mb-1">Filter by Placement Drive</label>
        <select value={driveFilter} onChange={e => setDriveFilter(e.target.value)} className="w-full sm:w-96 h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white">
          <option value="ALL">All Drives ({apps.length} applications)</option>
          {drives.map(d => {
            const co = companyService.getCompanyById(d.companyId);
            return <option key={d.id} value={d.id}>{co?.name} — {d.jobTitle}</option>;
          })}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Applications table */}
        <div className="lg:col-span-2 bg-white border border-[#E4E4E7] rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F4F5] border-b border-[#E4E4E7]">
                  <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Student</th>
                  <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Drive</th>
                  <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Status</th>
                  <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Offer</th>
                </tr>
              </thead>
              <tbody>
                {apps.map(app => {
                  const st = studentService.getStudentById(app.studentId);
                  const drv = recruitmentService.getDriveById(app.driveId);
                  const co = drv ? companyService.getCompanyById(drv.companyId) : null;
                  return (
                    <tr
                      key={app.id}
                      onClick={() => handleSelect(app.id)}
                      className={`border-b border-[#E4E4E7] last:border-b-0 cursor-pointer ${
                        selectedAppId === app.id ? 'bg-[#F4F4F5]' : 'hover:bg-[#F4F4F5]/60'
                      }`}
                    >
                      <td className="p-3">
                        <div className="text-xs font-bold text-[#111]">{st?.name}</div>
                        <div className="font-mono text-[9px] text-[#52525B]">{st?.registrationNumber}</div>
                      </td>
                      <td className="p-3">
                        <div className="text-xs font-semibold">{drv?.jobTitle}</div>
                        <div className="font-mono text-[9px] text-[#52525B]">{co?.name}</div>
                      </td>
                      <td className="p-3"><StatusBadge status={app.status} /></td>
                      <td className="p-3 font-mono text-[10px]">
                        {app.offerDetails ? `${app.offerDetails.package} (${app.offerDetails.offerStatus})` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Record Result / Offer Panel */}
        <div className="space-y-6">
          {!selectedApp || !selectedStudent ? (
            <div className="bg-white border border-[#E4E4E7] rounded p-6 text-xs text-[#52525B]">
              Select an application row to record company-communicated stage updates or offer details.
            </div>
          ) : (
            <>
              <form onSubmit={handleRecordStatus} className="bg-white border border-[#111] rounded p-6 space-y-4">
                <div>
                  <div className="font-mono text-[9px] text-[#52525B] uppercase">Record Company Feedback</div>
                  <div className="text-sm font-bold text-[#111] mt-0.5">{selectedStudent.name}</div>
                  <div className="font-mono text-[9px] text-[#52525B]">
                    {selectedCompany?.name} · {selectedDrive?.jobTitle}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Stage / Outcome</label>
                  <select
                    value={newStatus}
                    onChange={e => setNewStatus(e.target.value as ApplicationStatus)}
                    className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white"
                  >
                    {RECORDABLE_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Communication Note</label>
                  <textarea
                    value={statusNote}
                    onChange={e => setStatusNote(e.target.value)}
                    rows={2}
                    placeholder="e.g. Company confirmed shortlist after assessment."
                    className="w-full p-2.5 border border-[#D4D4D8] rounded text-xs"
                  />
                </div>

                <button type="submit" className="w-full py-2 bg-[#111] text-white font-mono text-[10px] font-bold uppercase rounded hover:bg-[#27272A]">
                  Record Result & Notify Student
                </button>
              </form>

              {/* Record Offer */}
              <form onSubmit={handleExtendOffer} className="bg-white border border-[#E4E4E7] rounded p-6 space-y-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#52525B]">
                  Record Company Offer
                </div>
                <div>
                  <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Offered Role *</label>
                  <input value={offerRole} onChange={e => setOfferRole(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Package (CTC) *</label>
                    <input value={offerPackage} onChange={e => setOfferPackage(e.target.value)} placeholder="8.5 LPA" className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
                  </div>
                  <div>
                    <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Offer Date</label>
                    <input type="date" value={offerDate} onChange={e => setOfferDate(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
                  </div>
                </div>
                <button type="submit" className="w-full py-2 border border-[#111] font-mono text-[10px] font-bold uppercase rounded hover:bg-[#111] hover:text-white transition-colors">
                  Record Offer & Notify
                </button>
              </form>

              {/* History */}
              <div className="bg-white border border-[#E4E4E7] rounded p-6">
                <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#52525B] mb-3">
                  Traceable Status History (Last updated {formatDate(selectedApp.updatedAt)})
                </div>
                <ApplicationTimeline history={selectedApp.statusHistory} />
              </div>
            </>
          )}
        </div>
      </div>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
