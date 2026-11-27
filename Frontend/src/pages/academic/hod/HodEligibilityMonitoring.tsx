import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { hodService } from '../../../services/hodService';
import { departmentService } from '../../../services/departmentService';
import { eligibilityService } from '../../../services/eligibilityService';
import { companyService } from '../../../services/companyService';
import { PageHeader, EmptyState } from '../../../components/common/UI';

export default function HodEligibilityMonitoring() {
  const { user } = useAuth();
  const hod = user ? hodService.getHodByUserId(user.id) : null;
  const dept = hod ? departmentService.getDepartmentById(hod.departmentId) : null;
  const students = user ? hodService.getDepartmentStudents(user.id) : [];
  const drives = user ? hodService.getDepartmentDrives(user.id) : [];

  const [selectedDriveId, setSelectedDriveId] = useState(drives[0]?.id ?? '');

  if (!user) return null;
  const activeDrive = drives.find(d => d.id === selectedDriveId) ?? drives[0];
  const company = activeDrive ? companyService.getCompanyById(activeDrive.companyId) : null;

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label={`Academic Portal · ${dept?.code ?? ''}`}
        title="Eligibility Monitoring"
        description="Compare department students against published drive criteria. Drive criteria are managed by the Placement Officer and cannot be altered here."
      />

      {drives.length === 0 ? (
        <EmptyState message="No published drives for your department" />
      ) : (
        <>
          {/* Drive Selector */}
          <div className="bg-white border border-[#E4E4E7] rounded p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1">
              <label className="block font-mono text-[9px] text-[#52525B] uppercase mb-1">Select Recruitment Drive</label>
              <select
                value={activeDrive?.id ?? ''}
                onChange={e => setSelectedDriveId(e.target.value)}
                className="w-full sm:w-96 h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white"
              >
                {drives.map(d => {
                  const co = companyService.getCompanyById(d.companyId);
                  return (
                    <option key={d.id} value={d.id}>
                      {co?.name} — {d.jobTitle} ({d.status})
                    </option>
                  );
                })}
              </select>
            </div>
            {activeDrive && (
              <div className="font-mono text-[10px] text-[#52525B] bg-[#F4F4F5] px-3 py-2 border border-[#E4E4E7] rounded">
                Criteria: Min CGPA <strong className="text-[#111]">{activeDrive.minimumCgpa.toFixed(2)}</strong> · Max Backlogs <strong className="text-[#111]">{activeDrive.maximumBacklogs}</strong> · Batch <strong className="text-[#111]">{activeDrive.graduationYear}</strong>
              </div>
            )}
          </div>

          {activeDrive && (
            <div className="bg-white border border-[#E4E4E7] rounded overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F4F4F5] border-b border-[#E4E4E7] flex justify-between items-center">
                <div className="text-xs font-bold text-[#111]">
                  {company?.name} — {activeDrive.jobTitle}
                </div>
                <div className="font-mono text-[9px] text-[#52525B]">
                  {students.filter(s => eligibilityService.checkEligibility(s.id, activeDrive.id).eligible).length} of {students.length} Eligible
                </div>
              </div>
              <div className="divide-y divide-[#E4E4E7]">
                {students.map(s => {
                  const res = eligibilityService.checkEligibility(s.id, activeDrive.id);
                  const unmet = res.reasons.filter(r => !r.met);
                  return (
                    <div key={s.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <Link to={`/academic/hod/students/${s.id}`} className="text-xs font-bold text-[#111] hover:underline">
                          {s.name}
                        </Link>
                        <div className="font-mono text-[9px] text-[#52525B] mt-0.5">
                          {s.registrationNumber} · CGPA {s.cgpa.toFixed(2)} · Backlogs {s.activeBacklogs}
                        </div>
                        {unmet.length > 0 && (
                          <div className="mt-1.5 text-[11px] text-red-700">
                            {unmet.map(u => u.detail).join(' ')}
                          </div>
                        )}
                      </div>
                      <span className={`font-mono text-[9px] font-bold px-2.5 py-1 rounded border flex-shrink-0 self-start sm:self-center ${
                        res.eligible ? 'bg-[#111] text-white border-[#111]' : 'bg-[#F4F4F5] text-[#52525B] border-[#D4D4D8]'
                      }`}>
                        {res.eligible ? 'ELIGIBLE' : 'INELIGIBLE'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
