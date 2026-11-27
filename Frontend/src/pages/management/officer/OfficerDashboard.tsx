import { Link } from 'react-router-dom';
import { analyticsService } from '../../../services/analyticsService';
import { recruitmentService } from '../../../services/recruitmentService';
import { applicationService } from '../../../services/applicationService';
import { companyService } from '../../../services/companyService';
import { studentService } from '../../../services/studentService';
import { PageHeader, StatCard } from '../../../components/common/UI';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatDate, daysUntil } from '../../../utils';

export default function OfficerDashboard() {
  const summary = analyticsService.getInstitutionSummary();
  const drives = recruitmentService.getAllDrives();
  const apps = applicationService.getAllApplications();
  const students = studentService.getAllStudents();

  const underReviewCount = apps.filter(a => a.status === 'UNDER_REVIEW').length;
  const openDrives = drives.filter(d => d.status === 'OPEN');
  const draftDrives = drives.filter(d => d.status === 'DRAFT');

  const recentApps = [...apps]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const upcomingRounds = openDrives
    .flatMap(d => d.rounds.filter(r => r.scheduledDate).map(r => ({ round: r, drive: d })))
    .sort((a, b) => new Date(a.round.scheduledDate!).getTime() - new Date(b.round.scheduledDate!).getTime())
    .slice(0, 4);

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Management Portal · Institution Overview"
        title="Placement Operations Overview"
        description="Institution-wide recruitment operations. Companies share opportunities and hiring decisions externally; Placement Officers coordinate drives and record results."
        action={
          <Link
            to="/management/officer/drives"
            className="px-4 py-2 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded hover:bg-[#27272A]"
          >
            + Manage Drives
          </Link>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
        <StatCard label="Total Students" value={summary.totalStudents} sub="Across 4 departments" />
        <StatCard label="Active Drives" value={summary.activeDrives} sub={`${draftDrives.length} draft(s)`} />
        <StatCard label="Applications" value={summary.totalApplications} sub={`${underReviewCount} under review`} />
        <StatCard label="Shortlisted" value={summary.shortlisted} sub="Active pipeline" />
        <StatCard label="Selected / Offered" value={summary.selected} sub="Company-confirmed" />
        <StatCard
          label="Placement Rate"
          value={`${summary.placementPercentage}%`}
          sub={`${summary.selected} of ${summary.totalStudents} students`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department-wise Summary */}
        <div className="lg:col-span-2 bg-white border border-[#E4E4E7] rounded p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
              Department-Wise Placement Summary
            </div>
            <Link to="/management/officer/analytics" className="font-mono text-[9px] font-semibold text-[#52525B] hover:text-[#111] underline">
              Full Analytics →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E4E7] bg-[#F4F4F5]">
                  <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Department</th>
                  <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Students</th>
                  <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Applied</th>
                  <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Shortlisted</th>
                  <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Selected</th>
                  <th className="p-3 font-mono text-[9px] uppercase text-[#52525B] text-right">Rate</th>
                </tr>
              </thead>
              <tbody>
                {summary.departmentSummaries.map(ds => (
                  <tr key={ds.departmentId} className="border-b border-[#E4E4E7] last:border-b-0">
                    <td className="p-3 text-xs font-semibold text-[#111]">{ds.departmentName}</td>
                    <td className="p-3 font-mono text-xs">{ds.totalStudents}</td>
                    <td className="p-3 font-mono text-xs">{ds.applied}</td>
                    <td className="p-3 font-mono text-xs">{ds.shortlisted}</td>
                    <td className="p-3 font-mono text-xs font-bold">{ds.selected}</td>
                    <td className="p-3 font-mono text-xs font-bold text-right">{ds.placementPercentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Deadlines & Rounds */}
        <div className="space-y-6">
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
              Upcoming Drive Deadlines
            </div>
            <div className="space-y-2.5">
              {openDrives.map(d => {
                const co = companyService.getCompanyById(d.companyId);
                const days = daysUntil(d.applicationDeadline);
                return (
                  <div key={d.id} className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded flex justify-between items-center">
                    <div>
                      <div className="text-xs font-bold text-[#111]">{d.jobTitle}</div>
                      <div className="font-mono text-[9px] text-[#52525B]">{co?.name}</div>
                    </div>
                    <span className="font-mono text-[9px] font-bold text-[#111]">{days}d left</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
              Scheduled Rounds
            </div>
            <div className="space-y-2.5">
              {upcomingRounds.map(({ round, drive }) => (
                <div key={round.id} className="p-3 border border-[#E4E4E7] rounded">
                  <div className="text-xs font-bold text-[#111]">{round.name}</div>
                  <div className="font-mono text-[9px] text-[#52525B] mt-0.5">
                    {drive.jobTitle} · {formatDate(round.scheduledDate!)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-6 bg-white border border-[#E4E4E7] rounded p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
            Recent Recruitment Activity
          </div>
          <Link to="/management/officer/applicants" className="font-mono text-[9px] font-semibold text-[#52525B] hover:text-[#111] underline">
            All Applicants →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {recentApps.map(app => {
            const st = students.find(s => s.id === app.studentId);
            const drive = drives.find(d => d.id === app.driveId);
            return (
              <div key={app.id} className="p-3 border border-[#E4E4E7] rounded space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#111] truncate">{st?.name}</span>
                </div>
                <div className="font-mono text-[9px] text-[#52525B] truncate">{drive?.jobTitle}</div>
                <StatusBadge status={app.status} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
