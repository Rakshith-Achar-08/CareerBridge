import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { notificationService } from '../../../services/notificationService';
import { hodService } from '../../../services/hodService';
import { departmentService } from '../../../services/departmentService';
import { PageHeader, EmptyState } from '../../../components/common/UI';
import { timeAgo } from '../../../utils';

export default function HodNotifications() {
  const { user } = useAuth();
  const [, setVersion] = useState(0);

  if (!user) return null;
  const hod = hodService.getHodByUserId(user.id);
  const dept = hod ? departmentService.getDepartmentById(hod.departmentId) : null;
  const notifications = notificationService.getNotificationsForUser(user.id);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label={`Academic Portal · ${dept?.code ?? ''}`}
        title="Notifications"
        description={`${unreadCount} unread department notification${unreadCount === 1 ? '' : 's'}.`}
        action={
          unreadCount > 0 ? (
            <button
              onClick={() => { notificationService.markAllAsRead(user.id); setVersion(v => v + 1); }}
              className="px-4 py-2 border border-[#D4D4D8] bg-white rounded font-mono text-[10px] font-bold uppercase hover:border-[#111]"
            >
              Mark All Read
            </button>
          ) : undefined
        }
      />

      {notifications.length === 0 ? (
        <EmptyState message="No department notifications" />
      ) : (
        <div className="space-y-3">
          {notifications.map(n => (
            <div key={n.id} className={`p-5 border rounded flex justify-between items-start gap-4 ${n.read ? 'bg-white border-[#E4E4E7]' : 'bg-white border-[#111]'}`}>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {!n.read && <span className="w-2 h-2 rounded-full bg-[#111]" />}
                  <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded">{n.type}</span>
                  <span className="font-mono text-[9px] text-[#52525B]">{timeAgo(n.createdAt)}</span>
                </div>
                <h3 className="text-sm font-bold text-[#111]">{n.title}</h3>
                <p className="text-xs text-[#52525B] mt-1">{n.message}</p>
              </div>
              <button
                onClick={() => { notificationService.toggleRead(n.id); setVersion(v => v + 1); }}
                className="px-3 py-1.5 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-[#111] flex-shrink-0"
              >
                {n.read ? 'Mark Unread' : 'Mark Read'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
