import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { notificationService } from '../../../services/notificationService';
import { departmentService } from '../../../services/departmentService';
import { recruitmentService } from '../../../services/recruitmentService';
import { PageHeader, Toast, EmptyState } from '../../../components/common/UI';
import { timeAgo } from '../../../utils';
import type { Notification } from '../../../types';

export default function OfficerNotifications() {
  const { user } = useAuth();
  const [, setVersion] = useState(0);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<Notification['type']>('GENERAL');
  const [targetDeptIds, setTargetDeptIds] = useState<string[]>([]);
  const [driveId, setDriveId] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  if (!user) return null;

  const departments = departmentService.getDepartments();
  const drives = recruitmentService.getAllDrives();
  const officerNotifs = notificationService.getNotificationsForUser(user.id);

  const toggleDept = (id: string) => {
    setTargetDeptIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setToast({ msg: 'Title and message are required.', type: 'error' });
      return;
    }
    const count = notificationService.publishAnnouncement({
      title: title.trim(),
      message: message.trim(),
      type,
      targetDepartmentIds: targetDeptIds.length > 0 ? targetDeptIds : undefined,
      driveId: driveId || undefined,
    });
    setTitle('');
    setMessage('');
    setTargetDeptIds([]);
    setDriveId('');
    setVersion(v => v + 1);
    setToast({ msg: `Announcement delivered to ${count} student(s).`, type: 'success' });
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Management Portal · Communications"
        title="Notifications & Announcements"
        description="Publish recruitment announcements, schedule updates, and instructions to relevant students."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Publish Announcement */}
        <form onSubmit={handlePublish} className="bg-white border border-[#111] rounded p-6 space-y-4 h-fit">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#111] uppercase">
            Publish Student Announcement
          </div>

          <div>
            <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Announcement Title *</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Pre-Placement Talk Schedule — Northstar"
              className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Category</label>
              <select value={type} onChange={e => setType(e.target.value as Notification['type'])} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white">
                <option value="GENERAL">General Announcement</option>
                <option value="DRIVE">Drive Update</option>
                <option value="INTERVIEW">Interview Schedule</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Related Drive (Optional)</label>
              <select value={driveId} onChange={e => setDriveId(e.target.value)} className="w-full h-9 px-3 border border-[#D4D4D8] rounded text-xs bg-white">
                <option value="">None</option>
                {drives.map(d => <option key={d.id} value={d.id}>{d.jobTitle}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1.5">
              Target Departments (leave empty for all)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {departments.map(d => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDept(d.id)}
                  className={`px-2.5 py-1 border rounded font-mono text-[9px] font-bold ${
                    targetDeptIds.includes(d.id) ? 'bg-[#111] text-white border-[#111]' : 'bg-[#F4F4F5] text-[#52525B] border-[#D4D4D8]'
                  }`}
                >
                  {d.code}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-mono text-[9px] uppercase text-[#52525B] mb-1">Message *</label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={4}
              placeholder="Write instructions, schedule dates, or details..."
              className="w-full p-2.5 border border-[#D4D4D8] rounded text-xs"
            />
          </div>

          <button type="submit" className="w-full py-2.5 bg-[#111] text-white font-mono text-[10px] font-bold uppercase rounded hover:bg-[#27272A]">
            Send Announcement
          </button>
        </form>

        {/* Officer Inbox */}
        <div className="space-y-3">
          <div className="font-mono text-[10px] font-bold tracking-widest text-[#52525B] uppercase">
            Officer Inbox ({officerNotifs.length})
          </div>
          {officerNotifs.length === 0 ? (
            <EmptyState message="No notifications" />
          ) : (
            officerNotifs.map(n => (
              <div key={n.id} className={`p-4 border rounded ${n.read ? 'bg-white border-[#E4E4E7]' : 'bg-white border-[#111]'}`}>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded">{n.type}</span>
                  <span className="font-mono text-[9px] text-[#52525B]">{timeAgo(n.createdAt)}</span>
                </div>
                <div className="text-xs font-bold text-[#111]">{n.title}</div>
                <p className="text-xs text-[#52525B] mt-1">{n.message}</p>
                <button
                  onClick={() => { notificationService.toggleRead(n.id); setVersion(v => v + 1); }}
                  className="mt-2 font-mono text-[9px] font-bold underline text-[#52525B] hover:text-[#111]"
                >
                  {n.read ? 'Mark Unread' : 'Mark Read'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
