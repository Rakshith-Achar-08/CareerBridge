import { useState } from 'react';
import { recruitmentService } from '../../../services/recruitmentService';
import { recruitmentRoundService } from '../../../services/recruitmentRoundService';
import { companyService } from '../../../services/companyService';
import { applicationService } from '../../../services/applicationService';
import { studentService } from '../../../services/studentService';
import { PageHeader, EmptyState, Toast } from '../../../components/common/UI';
import { formatDate } from '../../../utils';

export default function OfficerRounds() {
  const drives = recruitmentService.getAllDrives();
  const [selectedDriveId, setSelectedDriveId] = useState(drives[0]?.id ?? '');
  const [, setVersion] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  // New round form
  const [roundName, setRoundName] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [instructions, setInstructions] = useState('');

  const activeDrive = drives.find(d => d.id === selectedDriveId) ?? drives[0];
  const company = activeDrive ? companyService.getCompanyById(activeDrive.companyId) : null;
  const rounds = activeDrive ? recruitmentRoundService.getRoundsForDrive(activeDrive.id) : [];
  const driveApps = activeDrive
    ? applicationService.getApplicationsByDrive(activeDrive.id).filter(a => a.status !== 'WITHDRAWN' && a.status !== 'REJECTED')
    : [];

  const handleAddRound = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDrive || !roundName.trim()) return;
    recruitmentRoundService.addRound(activeDrive.id, {
      name: roundName.trim(),
      order: rounds.length + 1,
      scheduledDate: scheduledDate ? new Date(scheduledDate).toISOString() : undefined,
      instructions: instructions.trim() || undefined,
    });
    setRoundName('');
    setScheduledDate('');
    setInstructions('');
    setVersion(v => v + 1);
    setToast('Recruitment round added.');
  };

  const handleRecordOutcome = (roundId: string, studentId: string, outcome: 'PASSED' | 'FAILED' | 'PENDING') => {
    if (!activeDrive) return;
    recruitmentRoundService.recordRoundResult({
      roundId,
      driveId: activeDrive.id,
      studentId,
      outcome,
    });
    setVersion(v => v + 1);
    setToast(`Recorded round outcome (${outcome}) from company feedback.`);
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Management Portal · Recruitment Rounds"
        title="Recruitment Rounds"
        description="Configure interview/assessment rounds per drive, publish instructions, and record round-level outcomes communicated by the company."
      />

      <div className="bg-white border border-[#E4E4E7] rounded p-4 mb-6">
        <label className="block font-mono text-[9px] text-[#52525B] uppercase mb-1">Select Drive</label>
        <select
          value={activeDrive?.id ?? ''}
          onChange={e => setSelectedDriveId(e.target.value)}
          className="w-full sm:w-96 h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white"
        >
          {drives.map(d => {
            const co = companyService.getCompanyById(d.companyId);
            return <option key={d.id} value={d.id}>{co?.name} — {d.jobTitle} ({d.status})</option>;
          })}
        </select>
      </div>

      {activeDrive && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rounds list */}
          <div className="lg:col-span-2 space-y-4">
            {rounds.length === 0 ? (
              <EmptyState message="No rounds configured for this drive" />
            ) : (
              rounds.map(round => {
                const results = recruitmentRoundService.getRoundResults(round.id);
                return (
                  <div key={round.id} className="bg-white border border-[#E4E4E7] rounded p-5">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="font-mono text-[9px] text-[#52525B] uppercase">
                          Round {round.order} · {company?.name}
                        </div>
                        <h3 className="text-sm font-bold text-[#111] mt-0.5">{round.name}</h3>
                        {round.instructions && <p className="text-xs text-[#52525B] mt-1">{round.instructions}</p>}
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-[9px] text-[#52525B]">SCHEDULED</div>
                        <div className="font-mono text-xs font-bold">{round.scheduledDate ? formatDate(round.scheduledDate) : 'TBA'}</div>
                      </div>
                    </div>

                    {/* Candidates in pipeline */}
                    <div className="pt-3 border-t border-[#E4E4E7]">
                      <div className="font-mono text-[9px] font-bold uppercase text-[#52525B] mb-2">
                        Candidates & Round Outcomes ({driveApps.length})
                      </div>
                      {driveApps.length === 0 ? (
                        <div className="text-xs text-[#52525B]">No active applicants for this drive.</div>
                      ) : (
                        <div className="space-y-2">
                          {driveApps.map(app => {
                            const st = studentService.getStudentById(app.studentId);
                            const rr = results.find(r => r.studentId === app.studentId);
                            return (
                              <div key={app.id} className="p-2.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded flex items-center justify-between gap-3">
                                <div>
                                  <div className="text-xs font-semibold text-[#111]">{st?.name}</div>
                                  <div className="font-mono text-[9px] text-[#52525B]">{st?.registrationNumber} · App: {app.status}</div>
                                </div>
                                <div className="flex gap-1.5">
                                  {(['PENDING', 'PASSED', 'FAILED'] as const).map(outcome => (
                                    <button
                                      key={outcome}
                                      onClick={() => handleRecordOutcome(round.id, app.studentId, outcome)}
                                      className={`px-2 py-1 rounded border font-mono text-[8px] font-bold uppercase ${
                                        (rr?.outcome ?? 'PENDING') === outcome
                                          ? 'bg-[#111] text-white border-[#111]'
                                          : 'bg-white text-[#52525B] border-[#D4D4D8] hover:border-[#111]'
                                      }`}
                                    >
                                      {outcome}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Add Round Form */}
          <form onSubmit={handleAddRound} className="bg-white border border-[#E4E4E7] rounded p-6 h-fit space-y-4">
            <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
              Add Recruitment Round
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Round Name *</label>
              <input
                value={roundName}
                onChange={e => setRoundName(e.target.value)}
                placeholder="e.g. Technical Interview Round 2"
                className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs"
              />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Scheduled Date</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={e => setScheduledDate(e.target.value)}
                className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs"
              />
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Instructions</label>
              <textarea
                value={instructions}
                onChange={e => setInstructions(e.target.value)}
                rows={3}
                placeholder="Mode, duration, topics..."
                className="w-full p-2.5 border border-[#D4D4D8] rounded text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-[#111] text-white font-mono text-[10px] font-bold uppercase rounded hover:bg-[#27272A]"
            >
              + Add Round
            </button>
          </form>
        </div>
      )}

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
