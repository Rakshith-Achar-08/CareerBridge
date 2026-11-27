import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { hodService } from '../../../services/hodService';
import { departmentService } from '../../../services/departmentService';
import { PageHeader, StatCard } from '../../../components/common/UI';

export default function HodAcademicPerformance() {
  const { user } = useAuth();
  const [gradYear, setGradYear] = useState<'ALL' | '2027'>('ALL');
  const [cgpaThreshold, setCgpaThreshold] = useState<number>(7.5);

  if (!user) return null;
  const hod = hodService.getHodByUserId(user.id);
  const dept = hod ? departmentService.getDepartmentById(hod.departmentId) : null;
  const allStudents = hodService.getDepartmentStudents(user.id);
  const students = allStudents.filter(s => gradYear === 'ALL' || String(s.graduationYear) === gradYear);

  const avgCgpa = students.length > 0
    ? (students.reduce((sum, s) => sum + s.cgpa, 0) / students.length).toFixed(2)
    : '0.00';

  const withBacklogs = students.filter(s => s.activeBacklogs > 0);
  const belowThreshold = students.filter(s => s.cgpa < cgpaThreshold || s.activeBacklogs > 0);

  const bands = [
    { label: '9.0 – 10.0', count: students.filter(s => s.cgpa >= 9.0).length },
    { label: '8.0 – 8.99', count: students.filter(s => s.cgpa >= 8.0 && s.cgpa < 9.0).length },
    { label: '7.0 – 7.99', count: students.filter(s => s.cgpa >= 7.0 && s.cgpa < 8.0).length },
    { label: 'Below 7.0', count: students.filter(s => s.cgpa < 7.0).length },
  ];

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label={`Academic Portal · ${dept?.code ?? ''}`}
        title="Academic Performance"
        description="CGPA distribution, backlog overview, and students who may miss common placement drive cutoffs."
      />

      {/* Filters */}
      <div className="bg-white border border-[#E4E4E7] rounded p-4 mb-6 flex flex-wrap items-center gap-4">
        <div>
          <label className="font-mono text-[9px] text-[#52525B] uppercase mr-2">Graduation Year:</label>
          <select
            value={gradYear}
            onChange={e => setGradYear(e.target.value as 'ALL' | '2027')}
            className="h-8 px-2.5 border border-[#D4D4D8] rounded text-xs bg-white"
          >
            <option value="ALL">All Batches</option>
            <option value="2027">2027</option>
          </select>
        </div>
        <div>
          <label className="font-mono text-[9px] text-[#52525B] uppercase mr-2">Benchmark CGPA Cutoff:</label>
          <select
            value={cgpaThreshold}
            onChange={e => setCgpaThreshold(Number(e.target.value))}
            className="h-8 px-2.5 border border-[#D4D4D8] rounded text-xs bg-white"
          >
            <option value={6.5}>6.50 CGPA</option>
            <option value={7.0}>7.00 CGPA</option>
            <option value={7.5}>7.50 CGPA</option>
            <option value={8.0}>8.00 CGPA</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Dept Cohort" value={students.length} />
        <StatCard label="Average CGPA" value={avgCgpa} />
        <StatCard label="Students with Backlogs" value={withBacklogs.length} />
        <StatCard label={`Below ${cgpaThreshold.toFixed(2)} or Backlogs`} value={belowThreshold.length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CGPA Distribution Chart */}
        <div className="bg-white border border-[#E4E4E7] rounded p-6">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-5">
            CGPA Distribution ({dept?.code})
          </div>
          <div className="space-y-4">
            {bands.map(b => {
              const pct = students.length > 0 ? Math.round((b.count / students.length) * 100) : 0;
              return (
                <div key={b.label}>
                  <div className="flex justify-between font-mono text-xs mb-1">
                    <span className="font-semibold text-[#111]">{b.label}</span>
                    <span className="text-[#52525B]">{b.count} student(s) ({pct}%)</span>
                  </div>
                  <div className="w-full h-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded overflow-hidden">
                    <div className="h-full bg-[#111111]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Students Below Benchmark */}
        <div className="bg-white border border-[#E4E4E7] rounded p-6">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-4">
            Students Not Meeting {cgpaThreshold.toFixed(2)} CGPA / 0 Backlogs
          </div>
          {belowThreshold.length === 0 ? (
            <div className="text-xs text-[#52525B]">All students in this cohort meet the selected benchmark.</div>
          ) : (
            <div className="space-y-2.5">
              {belowThreshold.map(s => (
                <div key={s.id} className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded flex items-center justify-between">
                  <div>
                    <Link to={`/academic/hod/students/${s.id}`} className="text-xs font-bold text-[#111] hover:underline">
                      {s.name}
                    </Link>
                    <div className="font-mono text-[9px] text-[#52525B] mt-0.5">
                      {s.registrationNumber} · CGPA {s.cgpa.toFixed(2)} · Backlogs: {s.activeBacklogs}
                    </div>
                  </div>
                  <Link
                    to={`/academic/hod/students/${s.id}`}
                    className="font-mono text-[9px] font-bold px-2 py-1 bg-white border border-[#D4D4D8] rounded hover:border-[#111]"
                  >
                    Inspect
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
