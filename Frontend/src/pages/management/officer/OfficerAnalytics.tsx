import { analyticsService } from '../../../services/analyticsService';
import { recruitmentService } from '../../../services/recruitmentService';
import { companyService } from '../../../services/companyService';
import { offerService } from '../../../services/offerService';
import { studentService } from '../../../services/studentService';
import { PageHeader, StatCard } from '../../../components/common/UI';

export default function OfficerAnalytics() {
  const summary = analyticsService.getInstitutionSummary();
  const drives = recruitmentService.getAllDrives();
  const companies = companyService.getAllCompanies();
  const offers = offerService.getAllOffers();

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Management Portal · Analytics"
        title="Institution Placement Analytics"
        description="Sample metrics computed dynamically from the shared placement mock records."
      />

      <div className="mb-6 p-3.5 bg-[#F4F4F5] border border-[#D4D4D8] rounded font-mono text-[10px] text-[#52525B]">
        LIVE COMPUTED SAMPLE METRICS: All figures below update automatically when applications, statuses, drives, or offers change across either portal.
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Students" value={summary.totalStudents} />
        <StatCard label="Active Drives" value={summary.activeDrives} />
        <StatCard label="Total Applications" value={summary.totalApplications} />
        <StatCard label="Offers Recorded" value={offers.length} />
        <StatCard
          label="Placement Rate"
          value={`${summary.placementPercentage}%`}
          sub={`${summary.selected} of ${summary.totalStudents} students`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Department Breakdown */}
        <div className="bg-white border border-[#E4E4E7] rounded p-6">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-5">
            Department-Wise Outcomes
          </div>
          <div className="space-y-4">
            {summary.departmentSummaries.map(ds => (
              <div key={ds.departmentId}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-[#111]">{ds.departmentName}</span>
                  <span className="font-mono text-[#52525B]">
                    {ds.selected}/{ds.totalStudents} placed ({ds.placementPercentage}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded overflow-hidden">
                  <div className="h-full bg-[#111111]" style={{ width: `${ds.placementPercentage}%` }} />
                </div>
                <div className="font-mono text-[9px] text-[#52525B] mt-1">
                  Applied: {ds.applied} · Shortlisted: {ds.shortlisted}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Drive Funnel */}
        <div className="bg-white border border-[#E4E4E7] rounded p-6">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-5">
            Drive Applicant Funnel
          </div>
          <div className="space-y-3">
            {drives.filter(d => d.status !== 'DRAFT').map(d => {
              const co = companyService.getCompanyById(d.companyId);
              const funnel = analyticsService.getDriveApplicationFunnel(d.id);
              return (
                <div key={d.id} className="p-3.5 border border-[#E4E4E7] rounded">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-bold text-[#111]">{co?.name} — {d.jobTitle}</span>
                    <span className="font-mono text-[9px] text-[#52525B]">{d.status}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 font-mono text-[9px] text-[#52525B]">
                    <span>Apps: <strong className="text-[#111]">{funnel.total}</strong></span>
                    <span>Review: <strong className="text-[#111]">{funnel.underReview}</strong></span>
                    <span>Shortlist: <strong className="text-[#111]">{funnel.shortlisted}</strong></span>
                    <span>Selected: <strong className="text-[#111]">{funnel.selected}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Company & Offers Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E4E4E7] rounded p-6">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
            Company-Wise Activity
          </div>
          <div className="space-y-2.5">
            {companies.filter(c => !c.archived).map(c => {
              const cDrives = drives.filter(d => d.companyId === c.id);
              const cSelected = cDrives.reduce((acc, d) => acc + analyticsService.getDriveApplicationFunnel(d.id).selected, 0);
              return (
                <div key={c.id} className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded flex justify-between items-center">
                  <div>
                    <div className="text-xs font-bold text-[#111]">{c.name}</div>
                    <div className="font-mono text-[9px] text-[#52525B]">{c.industry} · {c.location}</div>
                  </div>
                  <div className="font-mono text-[10px] text-right">
                    <div>{cDrives.length} drive(s)</div>
                    <div className="font-bold">{cSelected} selected</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#E4E4E7] rounded p-6">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
            Recorded Offers ({offers.length})
          </div>
          {offers.length === 0 ? (
            <div className="text-xs text-[#52525B]">No offers recorded yet.</div>
          ) : (
            <div className="space-y-2.5">
              {offers.map(o => {
                const st = studentService.getStudentById(o.studentId);
                return (
                  <div key={o.id} className="p-3 border border-[#E4E4E7] rounded flex justify-between items-center">
                    <div>
                      <div className="text-xs font-bold text-[#111]">{st?.name}</div>
                      <div className="font-mono text-[9px] text-[#52525B]">{o.offerDetails?.role}</div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-xs font-bold text-[#111]">{o.offerDetails?.package}</div>
                      <div className="text-[9px] text-[#52525B]">{o.offerDetails?.offerStatus}</div>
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
