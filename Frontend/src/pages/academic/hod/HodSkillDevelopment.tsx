import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { hodService } from '../../../services/hodService';
import { departmentService } from '../../../services/departmentService';
import { PageHeader } from '../../../components/common/UI';

export default function HodSkillDevelopment() {
  const { user } = useAuth();
  if (!user) return null;

  const hod = hodService.getHodByUserId(user.id);
  const dept = hod ? departmentService.getDepartmentById(hod.departmentId) : null;
  const students = hodService.getDepartmentStudents(user.id);
  const drives = hodService.getDepartmentDrives(user.id).filter(d => d.status === 'OPEN');

  // Aggregate required skills across open drives relevant to department
  const skillDemandMap = new Map<string, number>();
  drives.forEach(d => {
    d.requiredSkills.forEach(skill => {
      skillDemandMap.set(skill, (skillDemandMap.get(skill) ?? 0) + 1);
    });
  });

  const skillGaps = Array.from(skillDemandMap.entries()).map(([skill, driveCount]) => {
    const missingStudents = students.filter(s => !s.skills.includes(skill));
    return {
      skill,
      driveCount,
      missingCount: missingStudents.length,
      missingStudents,
      coveragePct: students.length > 0 ? Math.round(((students.length - missingStudents.length) / students.length) * 100) : 100,
    };
  }).sort((a, b) => b.missingCount - a.missingCount);

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label={`Academic Portal · ${dept?.code ?? ''}`}
        title="Skill Development & Training Insights"
        description="Advisory insights comparing open drive skill requirements against current department student profiles. Presented as recommendations for training focus."
      />

      <div className="mb-6 p-3.5 bg-[#F4F4F5] border border-[#D4D4D8] rounded font-mono text-[10px] text-[#52525B]">
        RECOMMENDATIONS ONLY: These insights highlight missing skills across student profiles to inform optional departmental training sessions.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {skillGaps.map(gap => (
          <div key={gap.skill} className="bg-white border border-[#E4E4E7] rounded p-5">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h3 className="text-sm font-bold text-[#111]">{gap.skill}</h3>
                <div className="font-mono text-[9px] text-[#52525B] mt-0.5">
                  Requested in {gap.driveCount} open drive(s)
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold px-2 py-1 bg-[#F4F4F5] border border-[#D4D4D8] rounded">
                {gap.coveragePct}% covered
              </span>
            </div>

            <div className="w-full h-2 bg-[#F4F4F5] border border-[#E4E4E7] rounded overflow-hidden mb-4">
              <div className="h-full bg-[#111111]" style={{ width: `${gap.coveragePct}%` }} />
            </div>

            <div className="font-mono text-[9px] font-bold uppercase text-[#52525B] mb-2">
              Students Who May Benefit ({gap.missingCount})
            </div>
            {gap.missingStudents.length === 0 ? (
              <div className="text-xs text-[#52525B]">All department students list this skill.</div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {gap.missingStudents.map(s => (
                  <Link
                    key={s.id}
                    to={`/academic/hod/students/${s.id}`}
                    className="px-2 py-1 bg-[#F4F4F5] border border-[#E4E4E7] rounded text-[11px] hover:border-[#111]"
                  >
                    {s.name} ({s.registrationNumber})
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
