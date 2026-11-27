import type { ApplicationStatus, DriveStatus } from '../../types';
import { STATUS_LABELS, DRIVE_STATUS_LABELS } from '../../utils';

interface StatusBadgeProps {
  status: ApplicationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const bgMap: Record<ApplicationStatus, string> = {
    APPLIED: 'bg-[#F4F4F5] border-[#D4D4D8] text-[#52525B]',
    UNDER_REVIEW: 'bg-[#F4F4F5] border-[#D4D4D8] text-[#52525B]',
    SHORTLISTED: 'bg-[#111111] border-[#111111] text-white',
    ASSESSMENT: 'bg-[#111111] border-[#111111] text-white',
    INTERVIEW: 'bg-[#111111] border-[#111111] text-white',
    SELECTED: 'bg-[#111111] border-[#111111] text-white',
    REJECTED: 'bg-white border-[#D4D4D8] text-[#52525B]',
    OFFERED: 'bg-[#111111] border-[#111111] text-white',
    ACCEPTED: 'bg-[#111111] border-[#111111] text-white',
    WITHDRAWN: 'bg-white border-[#D4D4D8] text-[#52525B]',
  };

  return (
    <span
      className={`inline-block border rounded px-[7px] py-[4px] font-mono text-[9px] font-bold tracking-wider uppercase ${bgMap[status] ?? 'bg-gray-100 text-gray-700'}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

interface DriveStatusBadgeProps {
  status: DriveStatus;
}

export function DriveStatusBadge({ status }: DriveStatusBadgeProps) {
  const cls: Record<DriveStatus, string> = {
    DRAFT: 'bg-[#F4F4F5] border-[#D4D4D8] text-[#52525B]',
    PUBLISHED: 'bg-[#F4F4F5] border-[#D4D4D8] text-[#52525B]',
    OPEN: 'bg-[#111111] border-[#111111] text-white',
    CLOSED: 'bg-white border-[#D4D4D8] text-[#52525B]',
    ARCHIVED: 'bg-white border-[#D4D4D8] text-[#52525B]',
  };

  return (
    <span className={`inline-block border rounded px-[7px] py-[4px] font-mono text-[9px] font-bold tracking-wider uppercase ${cls[status]}`}>
      {DRIVE_STATUS_LABELS[status]}
    </span>
  );
}
