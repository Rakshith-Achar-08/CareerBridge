import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import { recruitmentService } from '../../../services/recruitmentService';
import { companyService } from '../../../services/companyService';
import { PageHeader, EmptyState } from '../../../components/common/UI';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatDate } from '../../../utils';

export default function StudentInterviews() {
  const { user } = useAuth();
  const profile = user ? studentService.getProfile(user.id) : null;

  if (!profile) return <div className="p-8 text-sm text-[#52525B]">Loading…</div>;

  const activeApps = studentService
    .getApplications(profile.id)
    .filter(a => a.status !== 'WITHDRAWN' && a.status !== 'REJECTED');

  const scheduleItems = activeApps.flatMap(app => {
    const drive = recruitmentService.getDriveById(app.driveId);
    const company = drive ? companyService.getCompanyById(drive.companyId) : null;
    if (!drive) return [];
    return drive.rounds.map(round => ({
      round,
      drive,
      company,
      app,
    }));
  });

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Academic Portal · Schedule"
        title="Interviews & Recruitment Rounds"
        description="Upcoming assessments, interview schedules, and round instructions for your active applications."
      />

      {scheduleItems.length === 0 ? (
        <EmptyState message="No scheduled rounds yet" sub="Apply to open drives to view their recruitment round schedules." />
      ) : (
        <div className="space-y-3">
          {scheduleItems.map(({ round, drive, company, app }) => (
            <div key={`${app.id}-${round.id}`} className="bg-white border border-[#E4E4E7] rounded p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[9px] text-[#52525B] uppercase">
                  {company?.name ?? 'Company'} · {drive.jobTitle} · Round {round.order}
                </div>
                <div className="text-sm font-bold text-[#111111] mt-1">{round.name}</div>
                {round.instructions && <p className="text-xs text-[#52525B] mt-1">{round.instructions}</p>}
              </div>

              <div className="flex items-center gap-4 flex-shrink-0">
                <div className="text-right">
                  <div className="font-mono text-[9px] text-[#52525B]">DATE</div>
                  <div className="font-mono text-xs font-bold text-[#111111]">
                    {round.scheduledDate ? formatDate(round.scheduledDate) : 'TBA'}
                  </div>
                </div>
                <StatusBadge status={app.status} />
                <Link
                  to={`/academic/student/drives/${drive.id}`}
                  className="px-3 py-1.5 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-[#111111]"
                >
                  Drive
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
