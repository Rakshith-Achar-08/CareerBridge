import { mockState } from '../data/mockData';
import type { RecruitmentRound, RoundResult } from '../types';

export const recruitmentRoundService = {
  getRoundsForDrive(driveId: string): RecruitmentRound[] {
    const drive = mockState.drives.find(d => d.id === driveId);
    return drive ? [...drive.rounds].sort((a, b) => a.order - b.order) : [];
  },

  addRound(driveId: string, round: Omit<RecruitmentRound, 'id' | 'driveId'>): RecruitmentRound | null {
    const drive = mockState.drives.find(d => d.id === driveId);
    if (!drive) return null;
    const newRound: RecruitmentRound = {
      ...round,
      id: `round-${Date.now()}`,
      driveId,
    };
    drive.rounds = [...drive.rounds, newRound].sort((a, b) => a.order - b.order);
    return newRound;
  },

  updateRound(driveId: string, roundId: string, updates: Partial<Omit<RecruitmentRound, 'id' | 'driveId'>>): RecruitmentRound | null {
    const drive = mockState.drives.find(d => d.id === driveId);
    if (!drive) return null;
    const idx = drive.rounds.findIndex(r => r.id === roundId);
    if (idx === -1) return null;
    drive.rounds[idx] = { ...drive.rounds[idx], ...updates };
    drive.rounds.sort((a, b) => a.order - b.order);
    return drive.rounds[idx];
  },

  removeRound(driveId: string, roundId: string): boolean {
    const drive = mockState.drives.find(d => d.id === driveId);
    if (!drive) return false;
    const prevLen = drive.rounds.length;
    drive.rounds = drive.rounds.filter(r => r.id !== roundId);
    return drive.rounds.length < prevLen;
  },

  getRoundResults(roundId: string): RoundResult[] {
    return mockState.roundResults.filter(r => r.roundId === roundId);
  },

  recordRoundResult(params: {
    roundId: string;
    driveId: string;
    studentId: string;
    outcome: RoundResult['outcome'];
    note?: string;
  }): RoundResult {
    const existingIdx = mockState.roundResults.findIndex(
      r => r.roundId === params.roundId && r.studentId === params.studentId
    );
    const record: RoundResult = {
      id: existingIdx !== -1 ? mockState.roundResults[existingIdx].id : `rr-${Date.now()}-${params.studentId}`,
      roundId: params.roundId,
      driveId: params.driveId,
      studentId: params.studentId,
      outcome: params.outcome,
      note: params.note,
      recordedAt: new Date().toISOString(),
    };
    if (existingIdx !== -1) {
      mockState.roundResults[existingIdx] = record;
    } else {
      mockState.roundResults.push(record);
    }
    return record;
  },
};
