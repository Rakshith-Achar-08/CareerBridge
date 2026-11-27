import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import { recruitmentService } from '../../../services/recruitmentService';
import { companyService } from '../../../services/companyService';
import { eligibilityService } from '../../../services/eligibilityService';
import { applicationService } from '../../../services/applicationService';
import { departmentService } from '../../../services/departmentService';
import { PageHeader, EmptyState } from '../../../components/common/UI';
import { DriveStatusBadge } from '../../../components/common/StatusBadge';
import { formatDate, daysUntil } from '../../../utils';

export default function StudentDrives() {
  const { user } = useAuth();
  const profile = user ? studentService.getProfile(user.id) : null;
  const allDepts = departmentService.getDepartments();

  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL_OPEN' | 'ELIGIBLE' | 'CLOSED'>('ALL_OPEN');
  const [sortBy, setSortBy] = useState<'DEADLINE' | 'CGPA' | 'MATCH'>('DEADLINE');

  const allDrives = recruitmentService.getAllDrives();

  const filteredDrives = useMemo(() => {
    if (!profile) return [];
    // Students never see DRAFT drives
    const visible = allDrives.filter(d => d.status !== 'DRAFT' && d.status !== 'ARCHIVED');

    return visible
      .filter(d => {
        if (filterMode === 'CLOSED') return d.status === 'CLOSED';
        if (filterMode === 'ALL_OPEN') return d.status === 'OPEN' || d.status === 'PUBLISHED';
        if (filterMode === 'ELIGIBLE') {
          if (d.status !== 'OPEN' && d.status !== 'PUBLISHED') return false;
          return eligibilityService.checkEligibility(profile.id, d.id).eligible;
        }
        return true;
      })
      .filter(d => {
        if (!search.trim()) return true;
        const co = companyService.getCompanyById(d.companyId);
        const q = search.toLowerCase();
        return (
          d.jobTitle.toLowerCase().includes(q) ||
          (co?.name.toLowerCase().includes(q) ?? false) ||
          d.location.toLowerCase().includes(q) ||
          d.requiredSkills.some(s => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'CGPA') return b.minimumCgpa - a.minimumCgpa;
        if (sortBy === 'MATCH') {
          const sa = eligibilityService.getSkillMatch(profile.skills, a.id).matchScore;
          const sb = eligibilityService.getSkillMatch(profile.skills, b.id).matchScore;
          return sb - sa;
        }
        return new Date(a.applicationDeadline).getTime() - new Date(b.applicationDeadline).getTime();
      });
  }, [allDrives, profile, filterMode, search, sortBy]);

  if (!profile) return <div className="p-8 text-sm text-[#52525B]">Loading…</div>;

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Academic Portal · Opportunities"
        title="Find Opportunities"
        description="Browse published placement drives. Formal academic eligibility is checked separately from resume skill matching."
      />

      {/* Search & Filters */}
      <div className="bg-white border border-[#E4E4E7] rounded p-4 mb-6 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search company, role, location, skill..."
          className="h-9 px-3 border border-[#D4D4D8] rounded text-xs focus:outline-none focus:border-[#111111]"
        />
        <select
          value={filterMode}
          onChange={e => setFilterMode(e.target.value as 'ALL_OPEN' | 'ELIGIBLE' | 'CLOSED')}
          className="h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white focus:outline-none focus:border-[#111111]"
        >
          <option value="ALL_OPEN">Open Drives (All Published)</option>
          <option value="ELIGIBLE">Eligible for Me Only</option>
          <option value="CLOSED">Closed Drives (Unavailable)</option>
        </select>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as 'DEADLINE' | 'CGPA' | 'MATCH')}
          className="h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white focus:outline-none focus:border-[#111111]"
        >
          <option value="DEADLINE">Sort by Deadline</option>
          <option value="MATCH">Sort by Skill Alignment</option>
          <option value="CGPA">Sort by Min CGPA</option>
        </select>
      </div>

      {/* Drive List */}
      {filteredDrives.length === 0 ? (
        <EmptyState message="No matching drives found" sub="Try adjusting your search or filter settings." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredDrives.map(drive => {
            const company = companyService.getCompanyById(drive.companyId);
            const elig = eligibilityService.checkEligibility(profile.id, drive.id);
            const match = eligibilityService.getSkillMatch(profile.skills, drive.id);
            const existingApp = applicationService.getApplicationByStudentAndDrive(profile.id, drive.id);
            const days = daysUntil(drive.applicationDeadline);
            const deptCodes = drive.eligibleDepartmentIds
              .map(id => allDepts.find(d => d.id === id)?.code ?? id)
              .join(', ');
            const isClosed = drive.status === 'CLOSED' || days < 0;

            return (
              <div
                key={drive.id}
                className={`bg-white border rounded p-5 flex flex-col justify-between transition-colors ${
                  isClosed ? 'border-[#E4E4E7] opacity-80' : 'border-[#E4E4E7] hover:border-[#111111]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="font-mono text-[9px] font-semibold text-[#52525B] uppercase">
                        {company?.name ?? 'Company'} · {drive.location}
                      </div>
                      <h2 className="text-base font-bold text-[#111111] mt-1">{drive.jobTitle}</h2>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <DriveStatusBadge status={drive.status} />
                    </div>
                  </div>

                  <p className="text-xs text-[#52525B] line-clamp-2 leading-relaxed mb-4">
                    {drive.jobDescription}
                  </p>

                  {/* Key specs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded mb-4">
                    <div>
                      <div className="font-mono text-[8px] text-[#52525B] uppercase">Package</div>
                      <div className="font-mono text-[11px] font-bold text-[#111111] mt-0.5">{drive.ctc ?? 'Not specified'}</div>
                    </div>
                    <div>
                      <div className="font-mono text-[8px] text-[#52525B] uppercase">Min CGPA</div>
                      <div className="font-mono text-[11px] font-bold text-[#111111] mt-0.5">{drive.minimumCgpa.toFixed(2)}</div>
                    </div>
                    <div>
                      <div className="font-mono text-[8px] text-[#52525B] uppercase">Branches</div>
                      <div className="font-mono text-[10px] font-bold text-[#111111] mt-0.5 truncate">{deptCodes}</div>
                    </div>
                    <div>
                      <div className="font-mono text-[8px] text-[#52525B] uppercase">Deadline</div>
                      <div className="font-mono text-[10px] font-bold text-[#111111] mt-0.5">{formatDate(drive.applicationDeadline)}</div>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {drive.requiredSkills.map(skill => (
                      <span
                        key={skill}
                        className={`px-2 py-0.5 border rounded font-mono text-[9px] ${
                          profile.skills.includes(skill)
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7]'
                        }`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E4E4E7] flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`font-mono text-[9px] font-bold px-2 py-1 border rounded ${
                        elig.eligible
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#F4F4F5] text-[#52525B] border-[#D4D4D8]'
                      }`}
                    >
                      {elig.eligible ? '✓ ELIGIBLE' : '✕ NOT ELIGIBLE'}
                    </span>
                    <span className="font-mono text-[9px] text-[#52525B]">
                      Skill Match: <strong className="text-[#111111]">{match.matchScore}%</strong>
                    </span>
                    {existingApp && (
                      <span className="font-mono text-[9px] font-bold px-2 py-1 border border-[#111111] rounded">
                        APPLIED
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/academic/student/drives/${drive.id}`}
                    className="px-3.5 py-2 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded hover:bg-[#27272A] transition-colors"
                  >
                    {isClosed ? 'View Summary →' : 'View Details →'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
