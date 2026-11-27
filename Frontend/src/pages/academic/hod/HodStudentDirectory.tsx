import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { hodService } from '../../../services/hodService';
import { departmentService } from '../../../services/departmentService';
import { PageHeader, EmptyState } from '../../../components/common/UI';

export default function HodStudentDirectory() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState<'ALL' | 'VERIFIED' | 'PENDING' | 'FLAGGED'>('ALL');

  if (!user) return null;
  const hod = hodService.getHodByUserId(user.id);
  const dept = hod ? departmentService.getDepartmentById(hod.departmentId) : null;
  const students = hodService.getDepartmentStudents(user.id);

  const filtered = students
    .filter(s => {
      if (verifiedFilter === 'VERIFIED') return s.verified;
      if (verifiedFilter === 'PENDING') return !s.verified;
      if (verifiedFilter === 'FLAGGED') return !!s.flaggedForCorrection;
      return true;
    })
    .filter(s => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.registrationNumber.toLowerCase().includes(q) ||
        s.skills.some(sk => sk.toLowerCase().includes(q))
      );
    });

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label={`Academic Portal · ${dept?.code ?? 'Department'}`}
        title="Student Directory"
        description={`Showing students enrolled in ${dept?.name ?? 'your assigned department'} only.`}
      />

      <div className="bg-white border border-[#E4E4E7] rounded p-4 mb-6 grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search name, registration no., or skill..."
          className="h-9 px-3 border border-[#D4D4D8] rounded text-xs focus:outline-none focus:border-[#111]"
        />
        <select
          value={verifiedFilter}
          onChange={e => setVerifiedFilter(e.target.value as 'ALL' | 'VERIFIED' | 'PENDING' | 'FLAGGED')}
          className="h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white focus:outline-none focus:border-[#111]"
        >
          <option value="ALL">All Students ({students.length})</option>
          <option value="VERIFIED">Academic Record Verified</option>
          <option value="PENDING">Pending Verification</option>
          <option value="FLAGGED">Flagged for Correction</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="No students match your filters" />
      ) : (
        <div className="bg-white border border-[#E4E4E7] rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F4F5] border-b border-[#E4E4E7]">
                  <th className="p-3 font-mono text-[9px] font-semibold uppercase text-[#52525B]">Reg. No.</th>
                  <th className="p-3 font-mono text-[9px] font-semibold uppercase text-[#52525B]">Student Name</th>
                  <th className="p-3 font-mono text-[9px] font-semibold uppercase text-[#52525B]">Batch</th>
                  <th className="p-3 font-mono text-[9px] font-semibold uppercase text-[#52525B]">CGPA</th>
                  <th className="p-3 font-mono text-[9px] font-semibold uppercase text-[#52525B]">Backlogs</th>
                  <th className="p-3 font-mono text-[9px] font-semibold uppercase text-[#52525B]">Skills</th>
                  <th className="p-3 font-mono text-[9px] font-semibold uppercase text-[#52525B]">Verification</th>
                  <th className="p-3 font-mono text-[9px] font-semibold uppercase text-[#52525B] text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id} className="border-b border-[#E4E4E7] last:border-b-0 hover:bg-[#F4F4F5]/60">
                    <td className="p-3 font-mono text-xs font-semibold">{s.registrationNumber}</td>
                    <td className="p-3">
                      <div className="text-xs font-bold text-[#111]">{s.name}</div>
                      <div className="font-mono text-[9px] text-[#52525B]">{s.email}</div>
                    </td>
                    <td className="p-3 font-mono text-xs">{s.graduationYear}</td>
                    <td className="p-3 font-mono text-xs font-bold">{s.cgpa.toFixed(2)}</td>
                    <td className="p-3 font-mono text-xs">{s.activeBacklogs}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1 max-w-[220px]">
                        {s.skills.slice(0, 4).map(sk => (
                          <span key={sk} className="px-1.5 py-0.5 bg-[#F4F4F5] border border-[#E4E4E7] font-mono text-[8px] rounded">
                            {sk}
                          </span>
                        ))}
                        {s.skills.length > 4 && (
                          <span className="font-mono text-[8px] text-[#52525B]">+{s.skills.length - 4}</span>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-col gap-1 items-start">
                        <span className={`font-mono text-[8px] font-bold px-1.5 py-0.5 border rounded ${
                          s.verified ? 'bg-[#111] text-white border-[#111]' : 'bg-[#F4F4F5] text-[#52525B] border-[#D4D4D8]'
                        }`}>
                          {s.verified ? 'VERIFIED' : 'PENDING'}
                        </span>
                        {s.flaggedForCorrection && (
                          <span className="font-mono text-[8px] font-bold px-1.5 py-0.5 bg-amber-50 border border-amber-300 text-amber-800 rounded">
                            FLAGGED
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-right">
                      <Link
                        to={`/academic/hod/students/${s.id}`}
                        className="px-2.5 py-1 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-[#111]"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
