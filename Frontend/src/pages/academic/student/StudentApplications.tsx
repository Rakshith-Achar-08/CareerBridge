import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import { recruitmentService } from '../../../services/recruitmentService';
import { companyService } from '../../../services/companyService';
import { applicationService } from '../../../services/applicationService';
import { PageHeader, EmptyState, ConfirmDialog, Toast } from '../../../components/common/UI';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { ApplicationTimeline } from '../../../components/common/ApplicationTimeline';
import { formatDate } from '../../../utils';
import type { Application } from '../../../types';

export default function StudentApplications() {
  const { user } = useAuth();
  const profile = user ? studentService.getProfile(user.id) : null;

  const [, setVersion] = useState(0);
  const [nowTs] = useState(() => Date.now());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<Application | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  if (!profile) return <div className="p-8 text-sm text-[#52525B]">Loading…</div>;

  const applications = [...studentService.getApplications(profile.id)].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const canWithdraw = (app: Application) => {
    const drive = recruitmentService.getDriveById(app.driveId);
    const beforeDeadline = drive ? new Date(drive.applicationDeadline).getTime() >= nowTs : false;
    return beforeDeadline && (app.status === 'APPLIED' || app.status === 'UNDER_REVIEW');
  };

  const handleWithdraw = () => {
    if (!withdrawTarget) return;
    const res = applicationService.withdraw(withdrawTarget.id);
    setWithdrawTarget(null);
    if ('error' in res) {
      setToast({ msg: res.error, type: 'error' });
    } else {
      setVersion(v => v + 1);
      setToast({ msg: 'Application withdrawn.', type: 'success' });
    }
  };

  const handleOfferDecision = (appId: string, decision: 'ACCEPTED' | 'DECLINED') => {
    const res = applicationService.respondToOffer(appId, decision);
    if ('error' in res) {
      setToast({ msg: res.error, type: 'error' });
    } else {
      setVersion(v => v + 1);
      setToast({
        msg: decision === 'ACCEPTED' ? 'Offer accepted!' : 'Offer declined.',
        type: 'success',
      });
    }
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Academic Portal · Applications"
        title="My Applications"
        description="Track recruitment progress, status history, interview schedules, and recorded offers."
        action={
          <Link
            to="/academic/student/drives"
            className="px-4 py-2 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded hover:bg-[#27272A]"
          >
            Browse Drives
          </Link>
        }
      />

      {applications.length === 0 ? (
        <EmptyState message="No applications submitted yet" sub="Explore open drives in Find Opportunities." />
      ) : (
        <div className="space-y-4">
          {applications.map(app => {
            const drive = recruitmentService.getDriveById(app.driveId);
            const company = drive ? companyService.getCompanyById(drive.companyId) : null;
            const isExpanded = expandedId === app.id;
            const withdrawable = canWithdraw(app);

            return (
              <div key={app.id} className="bg-white border border-[#E4E4E7] rounded overflow-hidden">
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-[9px] text-[#52525B] uppercase">
                      {company?.name ?? 'Company'} · Applied {formatDate(app.appliedAt)}
                    </div>
                    <h3 className="text-base font-bold text-[#111111] mt-1">{drive?.jobTitle ?? 'Placement Drive'}</h3>
                    {drive && (
                      <div className="font-mono text-[9px] text-[#52525B] mt-1">
                        {drive.location} {drive.ctc ? `· ${drive.ctc}` : ''} · Deadline {formatDate(drive.applicationDeadline)}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <StatusBadge status={app.status} />
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : app.id)}
                      className="px-3 py-1.5 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-[#111111]"
                    >
                      {isExpanded ? 'Hide Timeline ▲' : 'Timeline & Details ▼'}
                    </button>
                    {withdrawable && (
                      <button
                        onClick={() => setWithdrawTarget(app)}
                        className="px-3 py-1.5 border border-red-300 text-red-700 rounded font-mono text-[9px] font-bold uppercase hover:bg-red-50"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>

                {/* Offer box if present */}
                {app.offerDetails && (
                  <div className="mx-5 mb-5 p-4 bg-[#F4F4F5] border border-[#111111] rounded flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="font-mono text-[9px] font-bold uppercase text-[#111111]">
                        Recorded Company Offer · {app.offerDetails.offerStatus}
                      </div>
                      <div className="text-sm font-bold text-[#111111] mt-1">
                        {app.offerDetails.role} — {app.offerDetails.package}
                      </div>
                      <div className="font-mono text-[9px] text-[#52525B] mt-0.5">
                        Offer Date: {formatDate(app.offerDetails.offerDate)}
                      </div>
                    </div>
                    {app.offerDetails.offerStatus === 'EXTENDED' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOfferDecision(app.id, 'ACCEPTED')}
                          className="px-3.5 py-2 bg-[#111111] text-white font-mono text-[9px] font-bold uppercase rounded hover:bg-[#27272A]"
                        >
                          Accept Offer
                        </button>
                        <button
                          onClick={() => handleOfferDecision(app.id, 'DECLINED')}
                          className="px-3.5 py-2 bg-white border border-[#D4D4D8] text-[#111111] font-mono text-[9px] font-bold uppercase rounded hover:border-[#111111]"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Expanded timeline + rounds */}
                {isExpanded && (
                  <div className="border-t border-[#E4E4E7] bg-[#F4F4F5] p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <div className="font-mono text-[9px] font-bold tracking-wider uppercase text-[#52525B] mb-3">
                        Status History
                      </div>
                      <ApplicationTimeline history={app.statusHistory} />
                    </div>
                    <div>
                      <div className="font-mono text-[9px] font-bold tracking-wider uppercase text-[#52525B] mb-3">
                        Drive Schedule & Instructions
                      </div>
                      {drive && drive.rounds.length > 0 ? (
                        <div className="space-y-2">
                          {drive.rounds.map(r => (
                            <div key={r.id} className="p-3 bg-white border border-[#E4E4E7] rounded">
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-semibold text-[#111111]">Round {r.order}: {r.name}</span>
                                {r.scheduledDate && <span className="font-mono text-[9px] text-[#52525B]">{formatDate(r.scheduledDate)}</span>}
                              </div>
                              {r.instructions && <p className="text-xs text-[#52525B] mt-1">{r.instructions}</p>}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-[#52525B]">No scheduled rounds published yet.</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!withdrawTarget}
        title="Withdraw Application"
        message="Are you sure you want to withdraw this application? You can only withdraw before the deadline while the application is still under initial review."
        confirmLabel="Withdraw Application"
        danger
        onConfirm={handleWithdraw}
        onCancel={() => setWithdrawTarget(null)}
      />

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
