import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { hodService } from '../../../services/hodService';
import { departmentService } from '../../../services/departmentService';
import { resumeService } from '../../../services/resumeService';
import { eligibilityService } from '../../../services/eligibilityService';
import { recruitmentService } from '../../../services/recruitmentService';
import { companyService } from '../../../services/companyService';
import { PageHeader, Toast } from '../../../components/common/UI';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatDate } from '../../../utils';

export default function HodStudentDetails() {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [, setVersion] = useState(0);
  const [flagReason, setFlagReason] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  if (!user || !studentId) return null;

  // Strictly enforces department isolation: returns null for students outside HOD's dept
  const student = hodService.getDepartmentStudentById(user.id, studentId);

  if (!student) {
    return (
      <div className="p-8">
        <button onClick={() => navigate('/academic/hod/students')} className="font-mono text-xs text-[#52525B] hover:text-[#111] mb-4">
          ← Back to Student Directory
        </button>
        <div className="bg-white border border-[#111] rounded p-6 max-w-lg">
          <div className="font-mono text-[10px] font-bold uppercase text-red-700 mb-2">Access Restricted</div>
          <p className="text-sm text-[#52525B]">
            This student record either does not exist or belongs to another department. HOD access is strictly limited to your assigned department.
          </p>
        </div>
      </div>
    );
  }

  const dept = departmentService.getDepartmentById(student.departmentId);
  const resume = resumeService.getResumeByStudent(student.id);
  const apps = hodService.getDepartmentApplications(user.id).filter(a => a.studentId === student.id);
  const openDrives = recruitmentService.getPublishedDrives();
  const eligibleDrives = openDrives.filter(d => eligibilityService.checkEligibility(student.id, d.id).eligible);

  const handleFlag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagReason.trim()) {
      setToast({ msg: 'Enter a reason before flagging the record.', type: 'error' });
      return;
    }
    hodService.flagStudentRecord(user.id, student.id, flagReason.trim());
    setFlagReason('');
    setVersion(v => v + 1);
    setToast({ msg: 'Record flagged for academic correction. Verified records were not overwritten.', type: 'success' });
  };

  const handleClearFlag = () => {
    hodService.clearStudentFlag(user.id, student.id);
    setVersion(v => v + 1);
    setToast({ msg: 'Correction flag cleared.', type: 'success' });
  };

  return (
    <div className="p-6 lg:p-8">
      <button onClick={() => navigate('/academic/hod/students')} className="font-mono text-[10px] font-semibold uppercase text-[#52525B] hover:text-[#111] mb-4 inline-block">
        ← Back to Student Directory
      </button>

      <PageHeader
        label={`${dept?.code ?? ''} · Student Profile`}
        title={student.name}
        description={`${student.registrationNumber} · Batch ${student.graduationYear} · ${student.email}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Academic summary & Flag tool */}
        <div className="space-y-6">
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
              Academic Summary
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between"><span className="text-[#52525B]">CGPA</span><span className="font-mono font-bold">{student.cgpa.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-[#52525B]">Percentage</span><span className="font-mono font-bold">{student.percentage.toFixed(1)}%</span></div>
              <div className="flex justify-between"><span className="text-[#52525B]">Active Backlogs</span><span className="font-mono font-bold">{student.activeBacklogs}</span></div>
              <div className="flex justify-between"><span className="text-[#52525B]">Verification</span><span className="font-mono font-bold">{student.verified ? 'Verified' : 'Pending'}</span></div>
              <div className="flex justify-between"><span className="text-[#52525B]">Resume</span><span className="font-mono font-bold">{resume ? resume.fileName : 'Not uploaded'}</span></div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#E4E4E7]">
              <div className="font-mono text-[9px] text-[#52525B] uppercase mb-2">Skills in Profile</div>
              <div className="flex flex-wrap gap-1.5">
                {student.skills.map(s => (
                  <span key={s} className="px-2 py-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded font-mono text-[9px]">{s}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Flag Incorrect Record */}
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-2">
              Record Verification Note
            </div>
            <p className="text-xs text-[#52525B] leading-relaxed mb-4">
              HODs may flag discrepancies for institutional correction without directly modifying verified academic figures.
            </p>
            {student.flaggedForCorrection ? (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded space-y-3">
                <div className="text-xs text-amber-900">
                  <strong>Flagged:</strong> {student.flagReason}
                </div>
                <button
                  onClick={handleClearFlag}
                  className="px-3 py-1.5 bg-white border border-amber-400 text-amber-900 font-mono text-[9px] font-bold uppercase rounded"
                >
                  Clear Flag
                </button>
              </div>
            ) : (
              <form onSubmit={handleFlag} className="space-y-3">
                <textarea
                  value={flagReason}
                  onChange={e => setFlagReason(e.target.value)}
                  rows={3}
                  placeholder="Describe academic record discrepancy..."
                  className="w-full p-2.5 border border-[#D4D4D8] rounded text-xs focus:outline-none focus:border-[#111]"
                />
                <button
                  type="submit"
                  className="w-full py-2 border border-[#111] rounded font-mono text-[9px] font-bold uppercase hover:bg-[#111] hover:text-white transition-colors"
                >
                  Flag Record for Correction
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right: Eligible Drives + Applications */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
              Eligible Open Drives ({eligibleDrives.length})
            </div>
            {eligibleDrives.length === 0 ? (
              <div className="text-xs text-[#52525B]">Not eligible for any currently open drives.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {eligibleDrives.map(d => {
                  const co = companyService.getCompanyById(d.companyId);
                  return (
                    <div key={d.id} className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded">
                      <div className="text-xs font-bold text-[#111]">{d.jobTitle}</div>
                      <div className="font-mono text-[9px] text-[#52525B] mt-0.5">{co?.name} · Min CGPA {d.minimumCgpa.toFixed(2)}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
              Recruitment Participation & Outcomes ({apps.length})
            </div>
            {apps.length === 0 ? (
              <div className="text-xs text-[#52525B]">No applications submitted yet.</div>
            ) : (
              <div className="space-y-3">
                {apps.map(app => {
                  const drive = recruitmentService.getDriveById(app.driveId);
                  const co = drive ? companyService.getCompanyById(drive.companyId) : null;
                  return (
                    <div key={app.id} className="p-4 border border-[#E4E4E7] rounded flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-[#111]">{drive?.jobTitle ?? 'Drive'}</div>
                        <div className="font-mono text-[9px] text-[#52525B] mt-0.5">
                          {co?.name} · Applied {formatDate(app.appliedAt)} · Updated {formatDate(app.updatedAt)}
                        </div>
                        {app.offerDetails && (
                          <div className="font-mono text-[9px] font-bold text-[#111] mt-1">
                            Offer: {app.offerDetails.package} ({app.offerDetails.offerStatus})
                          </div>
                        )}
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
