import { useState } from 'react';
import { recruitmentService } from '../../../services/recruitmentService';
import { companyService } from '../../../services/companyService';
import { departmentService } from '../../../services/departmentService';
import { applicationService } from '../../../services/applicationService';
import { notificationService } from '../../../services/notificationService';
import { PageHeader, EmptyState, Toast } from '../../../components/common/UI';
import { DriveStatusBadge } from '../../../components/common/StatusBadge';
import { formatDate } from '../../../utils';
import type { DriveStatus, PlacementDrive } from '../../../types';

export default function OfficerDrives() {
  const [, setVersion] = useState(0);
  const [statusFilter, setStatusFilter] = useState<'ALL' | DriveStatus>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingDrive, setEditingDrive] = useState<PlacementDrive | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const companies = companyService.getCompanies();
  const departments = departmentService.getDepartments();
  const allDrives = recruitmentService.getAllDrives();

  // Form state
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? '');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [employmentType, setEmploymentType] = useState('Full-Time');
  const [location, setLocation] = useState('');
  const [ctc, setCtc] = useState('');
  const [vacancies, setVacancies] = useState('10');
  const [deadline, setDeadline] = useState(() => new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [eligibleDepartmentIds, setEligibleDepartmentIds] = useState<string[]>(['dept-cse', 'dept-ise']);
  const [graduationYear, setGraduationYear] = useState('2027');
  const [minimumCgpa, setMinimumCgpa] = useState('7.0');
  const [maximumBacklogs, setMaximumBacklogs] = useState('0');
  const [skillsInput, setSkillsInput] = useState('Java, SQL, Git');

  const filteredDrives = allDrives.filter(d => statusFilter === 'ALL' || d.status === statusFilter);

  const openCreate = () => {
    setEditingDrive(null);
    setCompanyId(companies[0]?.id ?? '');
    setJobTitle('');
    setJobDescription('');
    setLocation('Bengaluru');
    setCtc('7.5 LPA');
    setVacancies('10');
    setEligibleDepartmentIds(['dept-cse', 'dept-ise']);
    setMinimumCgpa('7.0');
    setMaximumBacklogs('0');
    setSkillsInput('Java, SQL, Git');
    setFormOpen(true);
  };

  const openEdit = (d: PlacementDrive) => {
    setEditingDrive(d);
    setCompanyId(d.companyId);
    setJobTitle(d.jobTitle);
    setJobDescription(d.jobDescription);
    setEmploymentType(d.employmentType);
    setLocation(d.location);
    setCtc(d.ctc ?? '');
    setVacancies(d.vacancies ? String(d.vacancies) : '');
    setDeadline(d.applicationDeadline.slice(0, 10));
    setEligibleDepartmentIds([...d.eligibleDepartmentIds]);
    setGraduationYear(String(d.graduationYear));
    setMinimumCgpa(String(d.minimumCgpa));
    setMaximumBacklogs(String(d.maximumBacklogs));
    setSkillsInput(d.requiredSkills.join(', '));
    setFormOpen(true);
  };

  const toggleDept = (deptId: string) => {
    setEligibleDepartmentIds(prev =>
      prev.includes(deptId) ? prev.filter(id => id !== deptId) : [...prev, deptId]
    );
  };

  const handleSave = (e: React.FormEvent, publishImmediately: boolean) => {
    e.preventDefault();
    if (!companyId || !jobTitle.trim() || !location.trim() || eligibleDepartmentIds.length === 0) {
      setToast({ msg: 'Select company, job title, location, and at least one eligible department.', type: 'error' });
      return;
    }

    const parsedSkills = skillsInput.split(',').map(s => s.trim()).filter(Boolean);
    const payload = {
      companyId,
      jobTitle: jobTitle.trim(),
      jobDescription: jobDescription.trim() || 'Details shared with the placement office.',
      employmentType,
      location: location.trim(),
      ctc: ctc.trim() || undefined,
      vacancies: vacancies ? Number(vacancies) : undefined,
      applicationOpenDate: new Date().toISOString(),
      applicationDeadline: new Date(deadline).toISOString(),
      eligibleDepartmentIds,
      graduationYear: Number(graduationYear),
      minimumCgpa: Number(minimumCgpa),
      maximumBacklogs: Number(maximumBacklogs),
      requiredSkills: parsedSkills,
      rounds: editingDrive?.rounds ?? [
        { id: `r-${Date.now()}-1`, driveId: '', name: 'Online Assessment', order: 1 },
        { id: `r-${Date.now()}-2`, driveId: '', name: 'Technical Interview', order: 2 },
      ],
      status: (publishImmediately ? 'OPEN' : (editingDrive?.status ?? 'DRAFT')) as DriveStatus,
    };

    if (editingDrive) {
      recruitmentService.updateDrive(editingDrive.id, payload);
      setToast({ msg: `Updated drive "${payload.jobTitle}".`, type: 'success' });
    } else {
      const created = recruitmentService.createDrive(payload);
      created.rounds = created.rounds.map(r => ({ ...r, driveId: created.id }));
      if (publishImmediately) {
        const co = companyService.getCompanyById(companyId);
        notificationService.publishAnnouncement({
          title: `New Drive — ${co?.name ?? 'Company'}: ${created.jobTitle}`,
          message: `A new placement drive is now open. Minimum CGPA: ${created.minimumCgpa.toFixed(2)}. Deadline: ${formatDate(created.applicationDeadline)}.`,
          type: 'DRIVE',
          targetDepartmentIds: eligibleDepartmentIds,
          driveId: created.id,
        });
      }
      setToast({
        msg: publishImmediately ? `Published "${created.jobTitle}" to eligible students.` : `Saved "${created.jobTitle}" as draft.`,
        type: 'success',
      });
    }

    setFormOpen(false);
    setVersion(v => v + 1);
  };

  const handlePublish = (d: PlacementDrive) => {
    recruitmentService.publishDrive(d.id);
    const co = companyService.getCompanyById(d.companyId);
    notificationService.publishAnnouncement({
      title: `New Drive — ${co?.name ?? 'Company'}: ${d.jobTitle}`,
      message: `Applications are now open for ${d.jobTitle} at ${co?.name}. Deadline: ${formatDate(d.applicationDeadline)}.`,
      type: 'DRIVE',
      targetDepartmentIds: d.eligibleDepartmentIds,
      driveId: d.id,
    });
    setVersion(v => v + 1);
    setToast({ msg: `Drive "${d.jobTitle}" published! Eligible students have been notified.`, type: 'success' });
  };

  const handleClose = (d: PlacementDrive) => {
    recruitmentService.closeDrive(d.id);
    setVersion(v => v + 1);
    setToast({ msg: `Drive "${d.jobTitle}" closed.`, type: 'success' });
  };

  const handleArchive = (d: PlacementDrive) => {
    recruitmentService.updateDrive(d.id, { status: 'ARCHIVED' });
    setVersion(v => v + 1);
    setToast({ msg: `Drive "${d.jobTitle}" archived.`, type: 'success' });
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Management Portal · Drives"
        title="Placement Drives"
        description="Create, configure, publish, and close company recruitment drives. Select from existing institution departments."
        action={
          <button
            onClick={openCreate}
            className="px-4 py-2 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded hover:bg-[#27272A]"
          >
            + Create Drive
          </button>
        }
      />

      {/* Create / Edit Drive Form */}
      {formOpen && (
        <form onSubmit={e => handleSave(e, false)} className="mb-6 bg-white border border-[#111] rounded p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest">
              {editingDrive ? `Edit Drive — ${editingDrive.jobTitle}` : 'Create Placement Drive'}
            </div>
            <button type="button" onClick={() => setFormOpen(false)} className="text-xs text-[#52525B]">Cancel ✕</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Company *</label>
              <select value={companyId} onChange={e => setCompanyId(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white">
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Job Title *</label>
              <input value={jobTitle} onChange={e => setJobTitle(e.target.value)} placeholder="e.g. Associate Software Engineer" className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Location *</label>
              <input value={location} onChange={e => setLocation(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">CTC / Package</label>
              <input value={ctc} onChange={e => setCtc(e.target.value)} placeholder="e.g. 8.0 LPA" className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Vacancies</label>
              <input type="number" min="1" value={vacancies} onChange={e => setVacancies(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Application Deadline *</label>
              <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Min CGPA *</label>
              <input type="number" step="0.1" min="0" max="10" value={minimumCgpa} onChange={e => setMinimumCgpa(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Max Backlogs *</label>
              <input type="number" min="0" max="10" value={maximumBacklogs} onChange={e => setMaximumBacklogs(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Graduation Batch *</label>
              <input type="number" value={graduationYear} onChange={e => setGraduationYear(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1.5">Eligible Departments (Pre-configured) *</label>
            <div className="flex flex-wrap gap-2">
              {departments.map(d => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDept(d.id)}
                  className={`px-3 py-1.5 border rounded font-mono text-[10px] font-semibold ${
                    eligibleDepartmentIds.includes(d.id)
                      ? 'bg-[#111] text-white border-[#111]'
                      : 'bg-white text-[#52525B] border-[#D4D4D8]'
                  }`}
                >
                  {d.code} — {d.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Required Skills (comma-separated)</label>
            <input value={skillsInput} onChange={e => setSkillsInput(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs" />
          </div>

          <div>
            <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Job Description</label>
            <textarea value={jobDescription} onChange={e => setJobDescription(e.target.value)} rows={3} className="w-full p-2.5 border border-[#D4D4D8] rounded text-xs" />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="submit" className="px-4 py-2 border border-[#D4D4D8] rounded font-mono text-[10px] font-bold uppercase hover:border-[#111]">
              Save as Draft
            </button>
            <button
              type="button"
              onClick={e => handleSave(e, true)}
              className="px-5 py-2 bg-[#111] text-white rounded font-mono text-[10px] font-bold uppercase hover:bg-[#27272A]"
            >
              Save & Publish Drive
            </button>
          </div>
        </form>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(['ALL', 'OPEN', 'DRAFT', 'CLOSED', 'ARCHIVED'] as const).map(st => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded border font-mono text-[10px] font-bold uppercase ${
              statusFilter === st ? 'bg-[#111] text-white border-[#111]' : 'bg-white text-[#52525B] border-[#D4D4D8] hover:border-[#111]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Drives List */}
      {filteredDrives.length === 0 ? (
        <EmptyState message="No drives in this status" />
      ) : (
        <div className="space-y-3">
          {filteredDrives.map(d => {
            const co = companyService.getCompanyById(d.companyId);
            const appCount = applicationService.getApplicationsByDrive(d.id).filter(a => a.status !== 'WITHDRAWN').length;
            const deptCodes = d.eligibleDepartmentIds.map(id => departments.find(dp => dp.id === id)?.code ?? id).join(', ');
            return (
              <div key={d.id} className="bg-white border border-[#E4E4E7] rounded p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5 mb-1">
                    <DriveStatusBadge status={d.status} />
                    <span className="font-mono text-[9px] text-[#52525B] uppercase">{co?.name} · {d.location}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#111]">{d.jobTitle}</h3>
                  <div className="font-mono text-[9px] text-[#52525B] mt-1">
                    Min CGPA {d.minimumCgpa.toFixed(2)} · Backlogs ≤ {d.maximumBacklogs} · Depts: {deptCodes} · Deadline: {formatDate(d.applicationDeadline)} · Applicants: <strong className="text-[#111]">{appCount}</strong>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(d.status === 'DRAFT' || d.status === 'OPEN') && (
                    <button onClick={() => openEdit(d)} className="px-3 py-1.5 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-[#111]">
                      Edit
                    </button>
                  )}
                  {d.status === 'DRAFT' && (
                    <button onClick={() => handlePublish(d)} className="px-3 py-1.5 bg-[#111] text-white rounded font-mono text-[9px] font-bold uppercase hover:bg-[#27272A]">
                      Publish
                    </button>
                  )}
                  {d.status === 'OPEN' && (
                    <button onClick={() => handleClose(d)} className="px-3 py-1.5 border border-[#111] rounded font-mono text-[9px] font-bold uppercase hover:bg-[#111] hover:text-white">
                      Close Drive
                    </button>
                  )}
                  {d.status === 'CLOSED' && (
                    <>
                      <button onClick={() => handlePublish(d)} className="px-3 py-1.5 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-[#111]">
                        Reopen
                      </button>
                      <button onClick={() => handleArchive(d)} className="px-3 py-1.5 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-[#111]">
                        Archive
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
