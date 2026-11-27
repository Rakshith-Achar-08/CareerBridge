import { useState } from 'react';
import { analyticsService } from '../../../services/analyticsService';
import { recruitmentService } from '../../../services/recruitmentService';
import { companyService } from '../../../services/companyService';
import { applicationService } from '../../../services/applicationService';
import { studentService } from '../../../services/studentService';
import { departmentService } from '../../../services/departmentService';
import { PageHeader, Toast } from '../../../components/common/UI';

export default function OfficerReports() {
  const [toast, setToast] = useState<string | null>(null);
  const summary = analyticsService.getInstitutionSummary();
  const drives = recruitmentService.getAllDrives();
  const apps = applicationService.getAllApplications();
  const departments = departmentService.getDepartments();

  const downloadCsv = (filename: string, header: string[], rows: string[][]) => {
    const csv = [header.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Downloaded ${filename}`);
  };

  const exportDepartmentReport = () => {
    downloadCsv(
      'CareerBridge_Department_Placement_Report.csv',
      ['Department', 'Total Students', 'Applied', 'Shortlisted', 'Selected', 'Placement %'],
      summary.departmentSummaries.map(d => [
        `"${d.departmentName}"`,
        String(d.totalStudents),
        String(d.applied),
        String(d.shortlisted),
        String(d.selected),
        `${d.placementPercentage}%`,
      ])
    );
  };

  const exportDriveReport = () => {
    downloadCsv(
      'CareerBridge_Drive_Outcome_Report.csv',
      ['Company', 'Job Title', 'Status', 'Min CGPA', 'Applications', 'Shortlisted', 'Selected'],
      drives.map(d => {
        const co = companyService.getCompanyById(d.companyId);
        const f = analyticsService.getDriveApplicationFunnel(d.id);
        return [
          `"${co?.name ?? ''}"`,
          `"${d.jobTitle}"`,
          d.status,
          d.minimumCgpa.toFixed(2),
          String(f.total),
          String(f.shortlisted),
          String(f.selected),
        ];
      })
    );
  };

  const exportApplicantReport = () => {
    downloadCsv(
      'CareerBridge_Applications_Report.csv',
      ['Reg No', 'Student', 'Department', 'Company', 'Role', 'Status', 'Offer Package'],
      apps.map(a => {
        const st = studentService.getStudentById(a.studentId);
        const dept = st ? departments.find(d => d.id === st.departmentId) : null;
        const drv = recruitmentService.getDriveById(a.driveId);
        const co = drv ? companyService.getCompanyById(drv.companyId) : null;
        return [
          st?.registrationNumber ?? '',
          `"${st?.name ?? ''}"`,
          dept?.code ?? '',
          `"${co?.name ?? ''}"`,
          `"${drv?.jobTitle ?? ''}"`,
          a.status,
          a.offerDetails?.package ?? 'N/A',
        ];
      })
    );
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Management Portal · Reports"
        title="Placement Reports"
        description="Generate and export institutional, department-wise, company-wise, and drive-wise placement reports."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-[#E4E4E7] rounded p-5 flex flex-col justify-between">
          <div>
            <div className="font-mono text-[9px] text-[#52525B] uppercase mb-1">Report 01</div>
            <h3 className="text-sm font-bold text-[#111]">Department-Wise Placement Report</h3>
            <p className="text-xs text-[#52525B] mt-1 mb-4">
              Cohort totals, applications, shortlists, selections, and placement percentages per department.
            </p>
          </div>
          <button onClick={exportDepartmentReport} className="w-full py-2 bg-[#111] text-white font-mono text-[10px] font-bold uppercase rounded hover:bg-[#27272A]">
            Download CSV
          </button>
        </div>

        <div className="bg-white border border-[#E4E4E7] rounded p-5 flex flex-col justify-between">
          <div>
            <div className="font-mono text-[9px] text-[#52525B] uppercase mb-1">Report 02</div>
            <h3 className="text-sm font-bold text-[#111]">Company & Drive Outcome Report</h3>
            <p className="text-xs text-[#52525B] mt-1 mb-4">
              All drives, cutoff requirements, applicant counts, shortlists, and final selections.
            </p>
          </div>
          <button onClick={exportDriveReport} className="w-full py-2 bg-[#111] text-white font-mono text-[10px] font-bold uppercase rounded hover:bg-[#27272A]">
            Download CSV
          </button>
        </div>

        <div className="bg-white border border-[#E4E4E7] rounded p-5 flex flex-col justify-between">
          <div>
            <div className="font-mono text-[9px] text-[#52525B] uppercase mb-1">Report 03</div>
            <h3 className="text-sm font-bold text-[#111]">Full Application & Offer Ledger</h3>
            <p className="text-xs text-[#52525B] mt-1 mb-4">
              Student-level application records, current stages, and recorded offer packages.
            </p>
          </div>
          <button onClick={exportApplicantReport} className="w-full py-2 bg-[#111] text-white font-mono text-[10px] font-bold uppercase rounded hover:bg-[#27272A]">
            Download CSV
          </button>
        </div>
      </div>

      {/* Preview Table */}
      <div className="bg-white border border-[#E4E4E7] rounded overflow-hidden">
        <div className="px-5 py-3.5 bg-[#F4F4F5] border-b border-[#E4E4E7] font-mono text-[10px] font-bold uppercase text-[#52525B]">
          Institution Placement Summary Preview
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4E4E7]">
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Department</th>
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Students</th>
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Applied</th>
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Shortlisted</th>
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B]">Selected</th>
                <th className="p-3 font-mono text-[9px] uppercase text-[#52525B] text-right">Placement %</th>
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

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
