import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { hodService } from '../../../services/hodService';
import { departmentService } from '../../../services/departmentService';
import { eligibilityService } from '../../../services/eligibilityService';
import { companyService } from '../../../services/companyService';
import { PageHeader, EmptyState } from '../../../components/common/UI';
import { DriveStatusBadge, StatusBadge } from '../../../components/common/StatusBadge';

export default function HodRecruitmentMonitoring() {
  const { user } = useAuth();
  if (!user) return null;

  const hod = hodService.getHodByUserId(user.id);
  const dept = hod ? departmentService.getDepartmentById(hod.departmentId) : null;
  const students = hodService.getDepartmentStudents(user.id);
  const apps = hodService.getDepartmentApplications(user.id);
  const drives = hodService.getDepartmentDrives(user.id);

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label={`Academic Portal · ${dept?.code ?? ''}`}
        title="Recruitment Monitoring"
        description="View-only monitoring of relevant drives and department student pipeline progress. Stage updates are managed by the Placement Officer."
      />

      {drives.length === 0 ? (
        <EmptyState message="No drives available for this department" />
      ) : (
        <div className="space-y-6">
          {drives.map(drive => {
            const co = companyService.getCompanyById(drive.companyId);
            const eligible = students.filter(s => eligibilityService.checkEligibility(s.id, drive.id).eligible).length;
            const driveApps = apps.filter(a => a.driveId === drive.id && a.status !== 'WITHDRAWN');
            const shortlisted = driveApps.filter(a => ['SHORTLISTED', 'ASSESSMENT'].includes(a.status)).length;
            const interviewed = driveApps.filter(a => a.status === 'INTERVIEW').length;
            const selected = driveApps.filter(a => ['SELECTED', 'OFFERED', 'ACCEPTED'].includes(a.status)).length;
            const rejected = driveApps.filter(a => a.status === 'REJECTED').length;

            return (
              <div key={drive.id} className="bg-white border border-[#E4E4E7] rounded overflow-hidden">
                <div className="p-5 border-b border-[#E4E4E7] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-[9px] text-[#52525B] uppercase">{co?.name} · {drive.location}</div>
                    <h2 className="text-base font-bold text-[#111] mt-0.5">{drive.jobTitle}</h2>
                  </div>
                  <DriveStatusBadge status={drive.status} />
                </div>

                {/* Counts bar */}
                <div className="grid grid-cols-3 sm:grid-cols-6 bg-[#F4F4F5] border-b border-[#E4E4E7] divide-x divide-[#E4E4E7]">
                  {[
                    ['Eligible', eligible],
                    ['Applied', driveApps.length],
                    ['Shortlisted', shortlisted],
                    ['Interviewed', interviewed],
                    ['Selected', selected],
                    ['Rejected', rejected],
                  ].map(([lbl, val]) => (
                    <div key={String(lbl)} className="p-3 text-center">
                      <div className="font-mono text-[8px] text-[#52525B] uppercase">{lbl}</div>
                      <div className="text-base font-bold text-[#111] mt-0.5">{val}</div>
                    </div>
                  ))}
                </div>

                {/* Department student applications */}
                <div className="p-5">
                  {driveApps.length === 0 ? (
                    <div className="text-xs text-[#52525B]">No students from {dept?.code} have applied to this drive yet.</div>
                  ) : (
                    <div className="space-y-2">
                      {driveApps.map(a => {
                        const st = students.find(s => s.id === a.studentId);
                        return (
                          <div key={a.id} className="flex items-center justify-between p-3 border border-[#E4E4E7] rounded">
                            <div>
                              <Link to={`/academic/hod/students/${a.studentId}`} className="text-xs font-bold text-[#111] hover:underline">
                                {st?.name ?? 'Student'}
                              </Link>
                              <div className="font-mono text-[9px] text-[#52525B]">
                                {st?.registrationNumber} · CGPA {st?.cgpa.toFixed(2)}
                              </div>
                            </div>
                            <StatusBadge status={a.status} />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
