import type { ApplicationStatus, DriveStatus } from '../types';

export function formatDate(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function daysUntil(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  APPLIED: 'Applied',
  UNDER_REVIEW: 'Under Review',
  SHORTLISTED: 'Shortlisted',
  ASSESSMENT: 'Assessment',
  INTERVIEW: 'Interview',
  SELECTED: 'Selected',
  REJECTED: 'Rejected',
  OFFERED: 'Offered',
  ACCEPTED: 'Accepted',
  WITHDRAWN: 'Withdrawn',
};

export const DRIVE_STATUS_LABELS: Record<DriveStatus, string> = {
  DRAFT: 'Draft',
  PUBLISHED: 'Published',
  OPEN: 'Open',
  CLOSED: 'Closed',
  ARCHIVED: 'Archived',
};

export function getStatusClass(status: ApplicationStatus): string {
  switch (status) {
    case 'APPLIED': return 'status-applied';
    case 'UNDER_REVIEW': return 'status-review';
    case 'SHORTLISTED': return 'status-shortlisted';
    case 'ASSESSMENT': return 'status-assessment';
    case 'INTERVIEW': return 'status-interview';
    case 'SELECTED': return 'status-selected';
    case 'REJECTED': return 'status-rejected';
    case 'OFFERED': return 'status-offered';
    case 'ACCEPTED': return 'status-accepted';
    case 'WITHDRAWN': return 'status-withdrawn';
    default: return '';
  }
}

export function initials(name: string): string {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

export function clsx(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
