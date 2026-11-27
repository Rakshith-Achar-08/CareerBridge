import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { hodService } from '../../../services/hodService';
import { departmentService } from '../../../services/departmentService';
import { analyticsService } from '../../../services/analyticsService';
import { companyService } from '../../../services/companyService';
import { PageHeader, StatCard, Toast } from '../../../components/common/UI';

export default function HodReports() {
  const { user } = useAuth();
  const [toast, setToast] = useState<string | null>(null);

  if (!user) return null;
  const hod = hodService.getHodByUserId(user.id);
  const dept = hod ? departmentService.getDepartmentById(hod.departmentId) : null;
  const students = hodService.getDepartmentStudents(user.id);
  const apps = hodService.getDepartmentApplications(user.id);
  const drives = hodService.getDepartmentDrives(user.id);

  if (!dept) return null;
  const summary = analyticsService.getDepartmentSummary(dept.id);

  const downloadCsv = () => {
    const header = ['Reg No', 'Name', 'Graduation Year', 'CGPA', 'Backlogs', 'Verified', 'Applications', 'Latest Outcome'];
    const rows = students.map(s => {
      const sApps = apps.filter(a => a.studentId === s.id);
      const latest = sApps[sApps.length - 1]?.status ?? 'NONE';
      return [
        s.registrationNumber,
        `"${s.name}"`,
        String(s.graduationYear),
        s.cgpa.toFixed(2),
        String(s.activeBacklogs),
        s.verified ? 'YES' : 'NO',
        String(sApps.length),
        latest,
      ].join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dept.code}_Department_Placement_Report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${dept.code}_Department_Placement_Report.csv`);
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label={`Academic Portal · ${dept.code}`}
        title="Department Reports"
        description="Placement progress, drive participation, and department-level outcome summary."
        action={
          <button
            onClick={downloadCsv}
            className="px-4 py-2 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded hover:bg-[#27272A]"
          >
            Export CSV Report
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Students" value={summary.totalStudents} />
        <StatCard label="Applied" value={summary.applied} />
        <StatCard label="Shortlisted" value={summary.shortlisted} />
        <StatCard label="Selected / Offered" value={summary.selected} />
        <StatCard label="Placement Rate" value={`${summary.placementPercentage}%`} sub={`${summary.selected}/${summary.totalStudents}`} />
      </div>

      {/* Drive participation table */}
      <div className="bg-white border border-[#E4E4E7] rounded overflow-hidden">
        <div className="px-5 py-3.5 bg-[#F4F4F5] border-b border-[#E4E4E7] font-mono text-[10px] font-bold uppercase text-[#52525B]">
          Drive Participation Summary — {dept.name}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4E4E7]">
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Company & Role</th>
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Status</th>
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Applicants ({dept.code})</th>
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Shortlisted</th>
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Selected</th>
              </tr>
            </thead>
            <tbody>
              {drives.map(d => {
                const co = companyService.getCompanyById(d.companyId);
                const dApps = apps.filter(a => a.driveId === d.id && a.status !== 'WITHDRAWN');
                const short = dApps.filter(a => ['SHORTLISTED', 'ASSESSMENT', 'INTERVIEW', 'SELECTED', 'OFFERED', 'ACCEPTED'].includes(a.status)).length;
                const sel = dApps.filter(a => ['SELECTED', 'OFFERED', 'ACCEPTED'].includes(a.status)).length;
                return (
                  <tr key={d.id} className="border-b border-[#E4E4E7] last:border-b-0">
                    <td className="p-3 text-xs font-semibold text-[#111]">{co?.name} — {d.jobTitle}</td>
                    <td className="p-3 font-mono text-[10px]">{d.status}</td>
                    <td className="p-3 font-mono text-xs">{dApps.length}</td>
                    <td className="p-3 font-mono text-xs">{short}</td>
                    <td className="p-3 font-mono text-xs font-bold">{sel}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
