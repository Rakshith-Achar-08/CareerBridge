import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import { recruitmentService } from '../../../services/recruitmentService';
import { companyService } from '../../../services/companyService';
import { eligibilityService } from '../../../services/eligibilityService';
import { applicationService } from '../../../services/applicationService';
import { departmentService } from '../../../services/departmentService';
import { PageHeader, ConfirmDialog, Toast } from '../../../components/common/UI';
import { DriveStatusBadge, StatusBadge } from '../../../components/common/StatusBadge';
import { formatDate, daysUntil } from '../../../utils';

export default function DriveDetailPage() {
  const { driveId } = useParams<{ driveId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const profile = user ? studentService.getProfile(user.id) : null;
  const drive = driveId ? recruitmentService.getDriveById(driveId) : null;
  const company = drive ? companyService.getCompanyById(drive.companyId) : null;
  const allDepts = departmentService.getDepartments();

  const [existingApp, setExistingApp] = useState(() =>
    profile && drive ? applicationService.getApplicationByStudentAndDrive(profile.id, drive.id) : null
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  if (!profile || !drive || drive.status === 'DRAFT' || drive.status === 'ARCHIVED') {
    return (
      <div className="p-8">
        <button onClick={() => navigate('/academic/student/drives')} className="font-mono text-xs text-[#52525B] hover:text-[#111] mb-4">
          ← Back to Opportunities
        </button>
        <div className="p-8 bg-white border border-[#E4E4E7] rounded text-sm text-[#52525B]">
          This recruitment drive is unavailable or could not be found.
        </div>
      </div>
    );
  }

  const eligibility = eligibilityService.checkEligibility(profile.id, drive.id);
  const skillMatch = eligibilityService.getSkillMatch(profile.skills, drive.id);
  const days = daysUntil(drive.applicationDeadline);
  const isOpen = drive.status === 'OPEN' && days >= 0;
  const canApply = isOpen && eligibility.eligible && !existingApp;

  const eligibleDepts = drive.eligibleDepartmentIds
    .map(id => allDepts.find(d => d.id === id)?.code ?? id)
    .join(', ');

  const handleApply = () => {
    setConfirmOpen(false);
    const res = applicationService.apply(profile.id, drive.id);
    if ('error' in res) {
      setToast({ msg: res.error, type: 'error' });
    } else {
      setExistingApp(res);
      setToast({ msg: 'Application submitted successfully. Track progress in My Applications.', type: 'success' });
    }
  };

  return (
    <div className="p-6 lg:p-8">
      <button onClick={() => navigate('/academic/student/drives')} className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] hover:text-[#111] mb-4 inline-block">
        ← Back to Opportunities
      </button>

      <PageHeader
        label={company?.name ?? 'Company'}
        title={drive.jobTitle}
        description={`${drive.employmentType} · ${drive.location}${drive.ctc ? ` · ${drive.ctc}` : ''}${drive.vacancies ? ` · ${drive.vacancies} vacancies` : ''}`}
        action={
          <div className="flex items-center gap-3">
            <DriveStatusBadge status={drive.status} />
            {existingApp && <StatusBadge status={existingApp.status} />}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Description */}
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-3">Role Overview</div>
            <p className="text-sm text-[#111111] leading-relaxed mb-6">{drive.jobDescription}</p>

            {company && (
              <div className="pt-5 border-t border-[#E4E4E7]">
                <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-2">About {company.name}</div>
                <p className="text-xs text-[#52525B] leading-relaxed">{company.description}</p>
                <div className="font-mono text-[9px] text-[#52525B] mt-2">
                  Industry: {company.industry} · HQ: {company.location}
                  {company.website ? ` · ${company.website}` : ''}
                </div>
              </div>
            )}
          </div>

          {/* Academic Eligibility Breakdown */}
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
                Formal Academic Eligibility
              </div>
              <span className={`font-mono text-[9px] font-bold px-2.5 py-1 rounded border ${
                eligibility.eligible ? 'bg-[#111111] text-white border-[#111111]' : 'bg-[#F4F4F5] text-[#52525B] border-[#D4D4D8]'
              }`}>
                {eligibility.eligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}
              </span>
            </div>

            <div className="space-y-2.5">
              {eligibility.reasons.map(r => (
                <div key={r.criterion} className="flex items-start gap-3 p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded">
                  <span className={`font-mono text-[10px] font-bold mt-0.5 ${r.met ? 'text-[#111111]' : 'text-red-600'}`}>
                    {r.met ? '✓' : '✕'}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#111111]">{r.criterion}</div>
                    <div className="text-xs text-[#52525B] mt-0.5">{r.detail}</div>
                  </div>
                </div>
              ))}
            </div>
            <p className="font-mono text-[9px] text-[#52525B] mt-4">
              Note: Formal academic eligibility is evaluated strictly from verified academic records and cannot be overridden by resume skill matching.
            </p>
          </div>

          {/* Recruitment Rounds */}
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
              Recruitment Process
            </div>
            {drive.rounds.length === 0 ? (
              <div className="text-xs text-[#52525B]">Rounds will be announced shortly by the placement team.</div>
            ) : (
              <div className="space-y-3">
                {drive.rounds.map(r => (
                  <div key={r.id} className="p-3.5 border border-[#E4E4E7] rounded flex items-start justify-between gap-4">
                    <div>
                      <div className="font-mono text-[9px] text-[#52525B]">ROUND {r.order}</div>
                      <div className="text-xs font-bold text-[#111111] mt-0.5">{r.name}</div>
                      {r.instructions && <div className="text-xs text-[#52525B] mt-1">{r.instructions}</div>}
                    </div>
                    {r.scheduledDate && (
                      <div className="font-mono text-[9px] text-[#52525B] whitespace-nowrap">
                        {formatDate(r.scheduledDate)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Apply Box */}
          <div className="bg-white border border-[#111111] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
              Application Action
            </div>
            <div className="space-y-2 text-xs mb-5">
              <div className="flex justify-between"><span className="text-[#52525B]">Eligible Branches</span><span className="font-mono font-semibold">{eligibleDepts}</span></div>
              <div className="flex justify-between"><span className="text-[#52525B]">Graduation Batch</span><span className="font-mono font-semibold">{drive.graduationYear}</span></div>
              <div className="flex justify-between"><span className="text-[#52525B]">Min CGPA</span><span className="font-mono font-semibold">{drive.minimumCgpa.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-[#52525B]">Max Backlogs</span><span className="font-mono font-semibold">{drive.maximumBacklogs}</span></div>
              <div className="flex justify-between"><span className="text-[#52525B]">Deadline</span><span className="font-mono font-semibold">{formatDate(drive.applicationDeadline)}</span></div>
            </div>

            {existingApp ? (
              <div className="space-y-3">
                <div className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded text-xs text-[#111111]">
                  You have already applied to this drive. Current status: <strong>{existingApp.status}</strong>.
                </div>
                <button
                  onClick={() => navigate('/academic/student/applications')}
                  className="w-full py-2.5 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded hover:bg-[#27272A]"
                >
                  Track Application →
                </button>
              </div>
            ) : !isOpen ? (
              <div className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded text-xs text-[#52525B]">
                This drive is closed and no longer accepting applications.
              </div>
            ) : !eligibility.eligible ? (
              <div className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded text-xs text-[#52525B]">
                You do not meet the formal academic eligibility criteria for this drive.
              </div>
            ) : (
              <button
                onClick={() => setConfirmOpen(true)}
                disabled={!canApply}
                className="w-full py-2.5 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded hover:bg-[#27272A] transition-colors"
              >
                Apply Now
              </button>
            )}
          </div>

          {/* Resume Skill Match Insight */}
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-2">
              Resume Skill Alignment (Insight)
            </div>
            <div className="text-3xl font-black font-mono text-[#111111] mb-2">{skillMatch.matchScore}%</div>
            <div className="w-full h-2 bg-[#F4F4F5] border border-[#D4D4D8] rounded overflow-hidden mb-4">
              <div className="h-full bg-[#111111]" style={{ width: `${skillMatch.matchScore}%` }} />
            </div>

            <div className="space-y-3">
              <div>
                <div className="font-mono text-[9px] font-bold text-[#52525B] uppercase mb-1.5">
                  Matched Skills ({skillMatch.matchedSkills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {skillMatch.matchedSkills.length > 0 ? skillMatch.matchedSkills.map(s => (
                    <span key={s} className="px-2 py-0.5 bg-[#111111] text-white rounded font-mono text-[9px]">✓ {s}</span>
                  )) : <span className="text-xs text-[#52525B]">None yet</span>}
                </div>
              </div>
              <div>
                <div className="font-mono text-[9px] font-bold text-[#52525B] uppercase mb-1.5">
                  Missing Skills ({skillMatch.missingSkills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {skillMatch.missingSkills.length > 0 ? skillMatch.missingSkills.map(s => (
                    <span key={s} className="px-2 py-0.5 bg-[#F4F4F5] border border-[#D4D4D8] text-[#52525B] rounded font-mono text-[9px]">− {s}</span>
                  )) : <span className="text-xs text-[#52525B]">All required skills covered</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Application"
        message={`Submit your application for ${drive.jobTitle} at ${company?.name ?? 'this company'}? Your verified academic record and current profile skills will be shared with the placement team.`}
        confirmLabel="Submit Application"
        onConfirm={handleApply}
        onCancel={() => setConfirmOpen(false)}
      />

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
