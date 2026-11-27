import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import { departmentService } from '../../../services/departmentService';
import { PageHeader, Toast } from '../../../components/common/UI';

const SUGGESTED_SKILLS = ['Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'REST APIs', 'Git', 'React', 'TypeScript', 'Python', 'Docker', 'Linux', 'Pandas', 'Excel'];

export default function StudentProfilePage() {
  const { user } = useAuth();
  const initialProfile = user ? studentService.getProfile(user.id) : null;

  const [profile, setProfile] = useState(initialProfile);
  const [phone, setPhone] = useState(initialProfile?.phone ?? '');
  const [linkedIn, setLinkedIn] = useState(initialProfile?.linkedIn ?? '');
  const [github, setGithub] = useState(initialProfile?.github ?? '');
  const [skills, setSkills] = useState<string[]>(initialProfile?.skills ?? []);
  const [newSkill, setNewSkill] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  if (!profile) return <div className="p-8 text-sm text-[#52525B]">Loading…</div>;

  const dept = departmentService.getDepartmentById(profile.departmentId);

  const addSkill = (skill: string) => {
    const clean = skill.trim();
    if (!clean || skills.includes(clean)) return;
    setSkills(prev => [...prev, clean]);
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    setSkills(prev => prev.filter(s => s !== skill));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone && !/^\d{10}$/.test(phone.replace(/\s+/g, ''))) {
      setToast({ msg: 'Please enter a valid 10-digit phone number.', type: 'error' });
      return;
    }
    const updated = studentService.updateProfile(profile.id, {
      phone: phone.trim(),
      linkedIn: linkedIn.trim(),
      github: github.trim(),
      skills,
    });
    if (updated) {
      setProfile(updated);
      setToast({ msg: 'Profile updated successfully.', type: 'success' });
    }
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Academic Portal · Student Record"
        title="My Profile"
        description="Verified academic records are read-only and maintained by your institution. You can update contact links and skills below."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Verified Academic Record (Read-Only) */}
        <div className="bg-white border border-[#111111] rounded p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
              Verified Academic Record
            </div>
            <span className="font-mono text-[9px] font-bold px-2 py-0.5 bg-[#F4F4F5] border border-[#111111] rounded">
              {profile.verified ? 'VERIFIED' : 'PENDING'}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {[
              ['Full Name', profile.name],
              ['Registration No.', profile.registrationNumber],
              ['Institutional Email', profile.email],
              ['Department', dept?.name ?? profile.departmentId],
              ['Graduation Year', String(profile.graduationYear)],
              ['Verified CGPA', `${profile.cgpa.toFixed(2)} / 10.00`],
              ['Percentage', `${profile.percentage.toFixed(1)}%`],
              ['Active Backlogs', String(profile.activeBacklogs)],
            ].map(([label, val]) => (
              <div key={label} className="pb-2.5 border-b border-[#E4E4E7] last:border-b-0">
                <div className="font-mono text-[9px] text-[#52525B] uppercase">{label}</div>
                <div className="font-semibold text-[#111111] mt-0.5">{val}</div>
              </div>
            ))}
          </div>

          {profile.flaggedForCorrection && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-300 rounded text-xs text-amber-800">
              <strong>Flagged by HOD:</strong> {profile.flagReason}
            </div>
          )}

          <p className="mt-4 font-mono text-[9px] text-[#52525B] leading-relaxed">
            Official CGPA, backlogs, branch, and graduation year cannot be altered by students. Contact your HOD if a correction is needed.
          </p>
        </div>

        {/* Editable Profile Form */}
        <form onSubmit={handleSave} className="lg:col-span-2 bg-white border border-[#E4E4E7] rounded p-6 space-y-6">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
            Editable Profile & Skills
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[9px] font-semibold uppercase text-[#52525B] mb-1.5">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>
            <div>
              <label className="block font-mono text-[9px] font-semibold uppercase text-[#52525B] mb-1.5">LinkedIn URL</label>
              <input
                type="text"
                value={linkedIn}
                onChange={e => setLinkedIn(e.target.value)}
                placeholder="linkedin.com/in/username"
                className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-mono text-[9px] font-semibold uppercase text-[#52525B] mb-1.5">GitHub URL</label>
              <input
                type="text"
                value={github}
                onChange={e => setGithub(e.target.value)}
                placeholder="github.com/username"
                className="w-full h-10 px-3 border border-[#D4D4D8] rounded text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[9px] font-semibold uppercase text-[#52525B] mb-2">
              Skills ({skills.length})
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {skills.map(s => (
                <span key={s} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#111111] text-white rounded font-mono text-[10px]">
                  {s}
                  <button type="button" onClick={() => removeSkill(s)} className="opacity-70 hover:opacity-100" aria-label={`Remove ${s}`}>×</button>
                </span>
              ))}
              {skills.length === 0 && <span className="text-xs text-[#52525B]">No skills added yet.</span>}
            </div>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(newSkill); } }}
                placeholder="Add a skill (e.g. React, Python)"
                className="flex-1 h-9 px-3 border border-[#D4D4D8] rounded text-xs focus:outline-none focus:border-[#111111]"
              />
              <button
                type="button"
                onClick={() => addSkill(newSkill)}
                className="px-4 h-9 border border-[#111111] rounded font-mono text-[10px] font-bold uppercase hover:bg-[#111111] hover:text-white transition-colors"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_SKILLS.filter(s => !skills.includes(s)).map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addSkill(s)}
                  className="px-2 py-1 bg-[#F4F4F5] border border-[#E4E4E7] rounded font-mono text-[9px] text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4E4E7] flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded hover:bg-[#27272A]"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
