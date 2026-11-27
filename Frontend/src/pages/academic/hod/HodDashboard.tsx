import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { hodService } from '../../../services/hodService';
import { departmentService } from '../../../services/departmentService';
import { analyticsService } from '../../../services/analyticsService';
import { eligibilityService } from '../../../services/eligibilityService';
import { companyService } from '../../../services/companyService';
import { PageHeader, StatCard, EmptyState } from '../../../components/common/UI';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatDate } from '../../../utils';

export default function HodDashboard() {
  const { user } = useAuth();
  if (!user) return null;

  const hod = hodService.getHodByUserId(user.id);
  const dept = hod ? departmentService.getDepartmentById(hod.departmentId) : null;
  const students = hodService.getDepartmentStudents(user.id);
  const apps = hodService.getDepartmentApplications(user.id);
  const drives = hodService.getDepartmentDrives(user.id);

  if (!hod || !dept) {
    return <div className="p-8 text-sm text-[#52525B]">Department assignment not found.</div>;
  }

  const summary = analyticsService.getDepartmentSummary(dept.id);
  const openDrives = drives.filter(d => d.status === 'OPEN');

  const eligibleForAnyOpen = students.filter(s =>
    openDrives.some(d => eligibilityService.checkEligibility(s.id, d.id).eligible)
  ).length;

  const recentActivity = [...apps]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label={`Academic Portal · ${dept.code} Department`}
        title={`Department Overview — ${dept.name}`}
        description={`Scoped exclusively to ${dept.code}. Read-only monitoring of student participation, eligibility, and placement outcomes.`}
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
        <StatCard label="Dept Students" value={summary.totalStudents} sub={dept.code} />
        <StatCard label="Eligible (Open)" value={eligibleForAnyOpen} sub={`${openDrives.length} open drive(s)`} />
        <StatCard label="Applied" value={summary.applied} sub="Unique students" />
        <StatCard label="Shortlisted" value={summary.shortlisted} sub="In pipeline" />
        <StatCard label="Selected / Offered" value={summary.selected} sub="Recorded outcomes" />
        <StatCard
          label="Placement Rate"
          value={`${summary.placementPercentage}%`}
          sub={`${summary.selected} of ${summary.totalStudents} dept students`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Placement Trend by Drive */}
        <div className="lg:col-span-2 bg-white border border-[#E4E4E7] rounded p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
              Department Participation by Drive
            </div>
            <Link to="/academic/hod/recruitment" className="font-mono text-[9px] font-semibold text-[#52525B] hover:text-[#111] underline">
              Monitoring →
            </Link>
          </div>

          {drives.length === 0 ? (
            <EmptyState message="No relevant drives yet" />
          ) : (
            <div className="space-y-4">
              {drives.map(drive => {
                const company = companyService.getCompanyById(drive.companyId);
                const driveApps = apps.filter(a => a.driveId === drive.id && a.status !== 'WITHDRAWN');
                const eligibleCount = students.filter(s => eligibilityService.checkEligibility(s.id, drive.id).eligible).length;
                const shortlisted = driveApps.filter(a => ['SHORTLISTED', 'ASSESSMENT', 'INTERVIEW', 'SELECTED', 'OFFERED', 'ACCEPTED'].includes(a.status)).length;
                const selected = driveApps.filter(a => ['SELECTED', 'OFFERED', 'ACCEPTED'].includes(a.status)).length;
                const pct = eligibleCount > 0 ? Math.round((driveApps.length / eligibleCount) * 100) : 0;

                return (
                  <div key={drive.id} className="p-4 border border-[#E4E4E7] rounded">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div>
                        <div className="text-xs font-bold text-[#111]">{company?.name} — {drive.jobTitle}</div>
                        <div className="font-mono text-[9px] text-[#52525B]">
                          Status: {drive.status} · Min CGPA {drive.minimumCgpa.toFixed(2)}
                        </div>
                      </div>
                      <div className="font-mono text-[10px] text-[#111] font-bold">
                        {driveApps.length}/{eligibleCount} eligible applied ({pct}%)
                      </div>
                    </div>
                    <div className="w-full h-2 bg-[#F4F4F5] border border-[#E4E4E7] rounded overflow-hidden mb-2">
                      <div className="h-full bg-[#111111]" style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                    <div className="flex gap-4 font-mono text-[9px] text-[#52525B]">
                      <span>Eligible: <strong className="text-[#111]">{eligibleCount}</strong></span>
                      <span>Applied: <strong className="text-[#111]">{driveApps.length}</strong></span>
                      <span>Shortlisted: <strong className="text-[#111]">{shortlisted}</strong></span>
                      <span>Selected: <strong className="text-[#111]">{selected}</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Dept Recruitment Activity */}
        <div className="bg-white border border-[#E4E4E7] rounded p-6">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-5">
            Recent Department Activity
          </div>
          {recentActivity.length === 0 ? (
            <EmptyState message="No recent activity" />
          ) : (
            <div className="space-y-3">
              {recentActivity.map(app => {
                const st = students.find(s => s.id === app.studentId);
                const drive = drives.find(d => d.id === app.driveId);
                return (
                  <div key={app.id} className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/academic/hod/students/${app.studentId}`}
                        className="text-xs font-bold text-[#111111] hover:underline"
                      >
                        {st?.name ?? 'Student'}
                      </Link>
                      <StatusBadge status={app.status} />
                    </div>
                    <div className="font-mono text-[9px] text-[#52525B] mt-1">
                      {drive?.jobTitle ?? 'Drive'} · Updated {formatDate(app.updatedAt)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
