import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import { recruitmentService } from '../../../services/recruitmentService';
import { notificationService } from '../../../services/notificationService';
import { departmentService } from '../../../services/departmentService';
import { companyService } from '../../../services/companyService';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { StatCard, EmptyState } from '../../../components/common/UI';
import { formatDate, daysUntil, timeAgo } from '../../../utils';

export default function StudentDashboard() {
  const { user } = useAuth();
  const profile = user ? studentService.getProfile(user.id) : null;
  const applications = profile ? studentService.getApplications(profile.id) : [];
  const drives = profile ? recruitmentService.getDrivesForStudent(profile.departmentId, profile.graduationYear) : [];

  if (!profile) return <div className="p-8 text-sm text-[#52525B]">Loading…</div>;

  const dept = departmentService.getDepartmentById(profile.departmentId);
  const notifications = notificationService.getNotificationsForUser(user?.id ?? '').slice(0, 3);
  const upcomingRounds = applications
    .filter(a => a.status !== 'WITHDRAWN' && a.status !== 'REJECTED')
    .flatMap(a => {
      const drv = recruitmentService.getDriveById(a.driveId);
      if (!drv) return [];
      return drv.rounds.filter(r => r.scheduledDate).map(r => ({ round: r, drive: drv }));
    })
    .slice(0, 3);

  const appCounts = {
    applied: applications.filter(a => a.status === 'APPLIED').length,
    underReview: applications.filter(a => a.status === 'UNDER_REVIEW').length,
    shortlisted: applications.filter(a => ['SHORTLISTED', 'ASSESSMENT', 'INTERVIEW'].includes(a.status)).length,
    selected: applications.filter(a => ['SELECTED', 'OFFERED', 'ACCEPTED'].includes(a.status)).length,
    rejected: applications.filter(a => a.status === 'REJECTED').length,
  };

  const recentApps = [...applications]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  const upcomingDeadlines = drives
    .filter(d => d.status === 'OPEN')
    .filter(d => !applications.find(a => a.driveId === d.id && a.status !== 'WITHDRAWN'))
    .sort((a, b) => new Date(a.applicationDeadline).getTime() - new Date(b.applicationDeadline).getTime())
    .slice(0, 3);

  return (
    <div className="p-8">
      {/* Welcome */}
      <div className="mb-8 pb-6 border-b border-[#E4E4E7]">
        <div className="font-mono text-[10px] font-semibold tracking-widest text-[#52525B] uppercase mb-1.5">
          Academic Portal · Student
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome back, {profile.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-[#52525B]">{dept?.name} · Graduating {profile.graduationYear} · {profile.registrationNumber}</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="CGPA" value={profile.cgpa.toFixed(2)} sub={`Min 7.0 for most drives`} />
        <StatCard label="Active Backlogs" value={profile.activeBacklogs} sub={profile.activeBacklogs === 0 ? 'No backlogs' : 'May affect eligibility'} />
        <StatCard label="Applications" value={applications.filter(a => a.status !== 'WITHDRAWN').length} sub={`${appCounts.shortlisted} shortlisted`} />
        <StatCard label="Profile Complete" value={`${profile.profileComplete}%`} sub={profile.verified ? 'Verified' : 'Pending verification'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Application summary */}
        <div className="lg:col-span-2 space-y-6">
          {/* Application status breakdown */}
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">Application Summary</div>
              <Link to="/academic/student/applications" className="font-mono text-[9px] font-semibold text-[#52525B] hover:text-[#111] underline underline-offset-2">View all</Link>
            </div>
            <div className="grid grid-cols-5 gap-3">
              {Object.entries(appCounts).map(([key, count]) => (
                <div key={key} className="text-center p-3 bg-[#F4F4F5] rounded border border-[#E4E4E7]">
                  <div className="text-xl font-bold text-[#111]">{count}</div>
                  <div className="font-mono text-[8px] text-[#52525B] mt-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent applications */}
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">Recent Applications</div>
              <Link to="/academic/student/applications" className="font-mono text-[9px] font-semibold text-[#52525B] hover:text-[#111] underline underline-offset-2">View all</Link>
            </div>
            {recentApps.length === 0 ? (
              <EmptyState message="No applications yet" sub="Browse open drives to get started." />
            ) : (
              <div className="space-y-3">
                {recentApps.map(app => {
                  const drive = recruitmentService.getDriveById(app.driveId);
                  const company = drive ? companyService.getCompanyById(drive.companyId) : null;
                  return (
                    <div key={app.id} className="flex items-start justify-between gap-4 p-4 border border-[#E4E4E7] rounded hover:border-[#111] transition-colors">
                      <div>
                        <div className="text-[13px] font-semibold text-[#111]">{drive?.jobTitle ?? '—'}</div>
                        <div className="font-mono text-[9px] text-[#52525B] mt-0.5">{company?.name ?? '—'} · Applied {formatDate(app.appliedAt)}</div>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {/* Recent notifications & upcoming rounds */}
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">Upcoming Rounds & Notifications</div>
              <Link to="/academic/student/notifications" className="font-mono text-[9px] font-semibold text-[#52525B] hover:text-[#111] underline underline-offset-2">All notifications</Link>
            </div>
            <div className="space-y-2.5">
              {upcomingRounds.map(({ round, drive }) => (
                <div key={round.id} className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded flex justify-between items-center">
                  <div>
                    <div className="text-xs font-bold text-[#111]">{round.name} — {drive.jobTitle}</div>
                    {round.instructions && <div className="text-[11px] text-[#52525B] mt-0.5">{round.instructions}</div>}
                  </div>
                  <span className="font-mono text-[9px] font-bold text-[#111]">{formatDate(round.scheduledDate!)}</span>
                </div>
              ))}
              {notifications.map(n => (
                <div key={n.id} className="p-3 border border-[#E4E4E7] rounded flex justify-between items-start gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#111]">{n.title}</div>
                    <div className="text-[11px] text-[#52525B] mt-0.5 line-clamp-1">{n.message}</div>
                  </div>
                  <span className="font-mono text-[9px] text-[#52525B] whitespace-nowrap">{timeAgo(n.createdAt)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Upcoming deadlines */}
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">Open Drives for You</div>
            {upcomingDeadlines.length === 0 ? (
              <div className="text-xs text-[#52525B]">No new eligible drives.</div>
            ) : (
              <div className="space-y-3">
                {upcomingDeadlines.map(d => {
                  const co = companyService.getCompanyById(d.companyId);
                  const days = daysUntil(d.applicationDeadline);
                  return (
                    <Link key={d.id} to={`/academic/student/drives/${d.id}`} className="block p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded hover:border-[#111] transition-colors">
                      <div className="text-[11px] font-semibold text-[#111]">{d.jobTitle}</div>
                      <div className="font-mono text-[9px] text-[#52525B] mt-0.5">{co?.name}</div>
                      <div className={`font-mono text-[9px] mt-1 font-bold ${days <= 5 ? 'text-red-600' : 'text-[#52525B]'}`}>
                        {days > 0 ? `${days}d remaining` : 'Deadline passed'}
                      </div>
                    </Link>
                  );
                })}
                <Link to="/academic/student/drives" className="block font-mono text-[9px] font-semibold text-[#52525B] hover:text-[#111] text-center pt-1">
                  View all drives →
                </Link>
              </div>
            )}
          </div>

          {/* Profile snapshot */}
          <div className="bg-white border border-[#E4E4E7] rounded p-6">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">Your Profile</div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-[#52525B]">Skills listed</span><span className="font-semibold">{profile.skills.length}</span></div>
              <div className="flex justify-between"><span className="text-[#52525B]">Resume</span><span className="font-semibold">{profile.resumeId ? 'Uploaded' : 'Not uploaded'}</span></div>
              <div className="flex justify-between"><span className="text-[#52525B]">Verification</span><span className="font-semibold">{profile.verified ? 'Verified' : 'Pending'}</span></div>
            </div>
            <div className="mt-4 w-full bg-[#F4F4F5] border border-[#E4E4E7] rounded-full h-2">
              <div className="bg-[#111] h-2 rounded-full" style={{ width: `${profile.profileComplete}%` }} />
            </div>
            <div className="mt-1 font-mono text-[8px] text-[#52525B] flex justify-between">
              <span>Profile completion</span><span>{profile.profileComplete}%</span>
            </div>
            <Link to="/academic/student/profile" className="mt-4 block w-full text-center font-mono text-[9px] font-bold tracking-wider uppercase py-2.5 border border-[#D4D4D8] rounded hover:border-[#111] hover:bg-[#111] hover:text-white transition-all">
              Edit Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
