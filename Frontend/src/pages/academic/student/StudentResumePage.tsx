import { useState, useRef } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { studentService } from '../../../services/studentService';
import { resumeService } from '../../../services/resumeService';
import { PageHeader, ConfirmDialog, Toast } from '../../../components/common/UI';
import { formatDate, fileSize } from '../../../utils';

const SIMULATED_EXTRACTED_POOL = ['Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'REST APIs', 'Git', 'Docker', 'React', 'TypeScript', 'Python'];

export default function StudentResumePage() {
  const { user } = useAuth();
  const profile = user ? studentService.getProfile(user.id) : null;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [resume, setResume] = useState(() => (profile ? resumeService.getResumeByStudent(profile.id) : null));
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [editableSkills, setEditableSkills] = useState<string[]>(resume?.parsedSkills ?? profile?.skills ?? []);

  if (!profile) return <div className="p-8 text-sm text-[#52525B]">Loading…</div>;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = resumeService.uploadResume(profile.id, file.name, file.size);
    // Simulate parsing by combining student's current skills with sample detected skills based on filename
    const detected = Array.from(new Set([...profile.skills, ...SIMULATED_EXTRACTED_POOL.slice(0, 4)]));
    uploaded.parsedSkills = detected;
    setResume({ ...uploaded });
    setEditableSkills(detected);
    setToast({ msg: 'Resume uploaded and simulated parsing completed.', type: 'success' });
    e.target.value = '';
  };

  const handleSimulateSampleUpload = () => {
    const uploaded = resumeService.uploadResume(profile.id, `${profile.name.replace(/\s+/g, '_')}_Resume_2026.pdf`, 214500);
    const detected = Array.from(new Set([...profile.skills, 'Java', 'Spring Boot', 'SQL', 'Git']));
    uploaded.parsedSkills = detected;
    setResume({ ...uploaded });
    setEditableSkills(detected);
    setToast({ msg: 'Sample resume parsed (simulated demo behaviour).', type: 'success' });
  };

  const handleRemove = () => {
    resumeService.deleteResume(profile.id);
    setResume(null);
    setConfirmRemove(false);
    setToast({ msg: 'Resume removed.', type: 'success' });
  };

  const syncSkillsToProfile = () => {
    studentService.updateProfile(profile.id, { skills: editableSkills });
    if (resume) {
      const updated = resumeService.uploadResume(profile.id, resume.fileName, resume.fileSize);
      updated.parsedSkills = [...editableSkills];
      setResume({ ...updated });
    }
    setToast({ msg: 'Extracted skills synced to your student profile.', type: 'success' });
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Academic Portal · Resume"
        title="My Resume"
        description="Upload your resume and review simulated skill extraction. Note: Resume parsing and matching shown here are simulated frontend demo behaviour."
      />

      <div className="mb-6 p-3.5 bg-[#F4F4F5] border border-[#D4D4D8] rounded font-mono text-[10px] text-[#52525B]">
        SIMULATED DEMO BEHAVIOUR: Actual PDF text extraction and NLP parsing will run on the Spring Boot backend in production.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload / File Card */}
        <div className="bg-white border border-[#E4E4E7] rounded p-6 space-y-5">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
            Resume Document
          </div>

          {resume ? (
            <div className="p-4 bg-[#F4F4F5] border border-[#111111] rounded space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#111111]">{resume.fileName}</div>
                  <div className="font-mono text-[9px] text-[#52525B] mt-1">
                    {fileSize(resume.fileSize)} · Uploaded {formatDate(resume.uploadedAt)}
                  </div>
                </div>
                <span className="font-mono text-[9px] font-bold px-2 py-0.5 bg-[#111111] text-white rounded">ACTIVE</span>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 bg-[#111111] text-white font-mono text-[9px] font-bold uppercase rounded hover:bg-[#27272A]"
                >
                  Replace Resume
                </button>
                <button
                  onClick={() => setConfirmRemove(true)}
                  className="px-3.5 py-2 bg-white border border-red-300 text-red-700 font-mono text-[9px] font-bold uppercase rounded hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 border-2 border-dashed border-[#D4D4D8] rounded text-center space-y-3">
              <div className="text-sm font-semibold text-[#111111]">No resume uploaded</div>
              <p className="text-xs text-[#52525B]">Select a PDF/DOCX file or load a sample resume for simulated parsing.</p>
              <div className="flex justify-center gap-2 pt-2 flex-wrap">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase rounded hover:bg-[#27272A]"
                >
                  Choose File
                </button>
                <button
                  onClick={handleSimulateSampleUpload}
                  className="px-4 py-2 border border-[#D4D4D8] rounded font-mono text-[10px] font-bold uppercase hover:border-[#111111]"
                >
                  Use Sample Resume
                </button>
              </div>
            </div>
          )}

          <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="hidden" />

          {/* Parsed Education */}
          {resume && (
            <div className="pt-4 border-t border-[#E4E4E7]">
              <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase mb-3">
                Simulated Extracted Education
              </div>
              <div className="space-y-2">
                {resume.parsedEducation.map((edu, idx) => (
                  <div key={idx} className="p-3 bg-[#F4F4F5] border border-[#E4E4E7] rounded flex justify-between items-center">
                    <div>
                      <div className="text-xs font-semibold text-[#111111]">{edu.degree}</div>
                      <div className="font-mono text-[9px] text-[#52525B]">{edu.institution} · {edu.year}</div>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#111111]">{edu.score}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Parsed Skills Review & Sync */}
        <div className="bg-white border border-[#E4E4E7] rounded p-6 space-y-5">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
            Simulated Extracted Skills · Review & Sync
          </div>
          <p className="text-xs text-[#52525B] leading-relaxed">
            Review the skills identified from your resume. Remove incorrect extractions or add missing ones, then sync them to your student profile for accurate skill-match insights.
          </p>

          <div className="flex flex-wrap gap-2">
            {editableSkills.map(s => (
              <span key={s} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#111111] text-white rounded font-mono text-[10px]">
                {s}
                <button
                  type="button"
                  onClick={() => setEditableSkills(prev => prev.filter(x => x !== s))}
                  className="opacity-70 hover:opacity-100"
                >
                  ×
                </button>
              </span>
            ))}
            {editableSkills.length === 0 && <span className="text-xs text-[#52525B]">No skills extracted yet.</span>}
          </div>

          <div className="pt-2">
            <div className="font-mono text-[9px] text-[#52525B] uppercase mb-2">Add Missing Skill</div>
            <div className="flex flex-wrap gap-1.5">
              {SIMULATED_EXTRACTED_POOL.filter(s => !editableSkills.includes(s)).map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setEditableSkills(prev => [...prev, s])}
                  className="px-2 py-1 bg-[#F4F4F5] border border-[#E4E4E7] rounded font-mono text-[9px] hover:border-[#111111]"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4E4E7] flex justify-end">
            <button
              onClick={syncSkillsToProfile}
              className="px-5 py-2.5 bg-[#111111] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded hover:bg-[#27272A]"
            >
              Sync Skills to Profile
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmRemove}
        title="Remove Resume"
        message="Are you sure you want to remove your uploaded resume?"
        confirmLabel="Remove"
        danger
        onConfirm={handleRemove}
        onCancel={() => setConfirmRemove(false)}
      />

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
