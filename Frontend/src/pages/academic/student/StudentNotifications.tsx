import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { notificationService } from '../../../services/notificationService';
import { PageHeader, EmptyState } from '../../../components/common/UI';
import { timeAgo } from '../../../utils';

export default function StudentNotifications() {
  const { user } = useAuth();
  const [, setVersion] = useState(0);

  if (!user) return null;

  const notifications = notificationService.getNotificationsForUser(user.id);
  const unreadCount = notifications.filter(n => !n.read).length;

  const toggleRead = (id: string) => {
    notificationService.toggleRead(id);
    setVersion(v => v + 1);
  };

  const markAll = () => {
    notificationService.markAllAsRead(user.id);
    setVersion(v => v + 1);
  };

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        label="Academic Portal · Notifications"
        title="Notifications"
        description={`${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}.`}
        action={
          unreadCount > 0 ? (
            <button
              onClick={markAll}
              className="px-4 py-2 border border-[#D4D4D8] bg-white rounded font-mono text-[10px] font-bold uppercase hover:border-[#111111]"
            >
              Mark All Read
            </button>
          ) : undefined
        }
      />

      {notifications.length === 0 ? (
        <EmptyState message="No notifications" sub="You're all caught up." />
      ) : (
        <div className="space-y-3">
          {notifications.map(n => (
            <div
              key={n.id}
              className={`p-5 border rounded transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                n.read ? 'bg-white border-[#E4E4E7]' : 'bg-white border-[#111111]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {!n.read && <span className="w-2 h-2 rounded-full bg-[#111111]" />}
                  <span className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded">
                    {n.type}
                  </span>
                  <span className="font-mono text-[9px] text-[#52525B]">{timeAgo(n.createdAt)}</span>
                </div>
                <h3 className="text-sm font-bold text-[#111111]">{n.title}</h3>
                <p className="text-xs text-[#52525B] mt-1 leading-relaxed">{n.message}</p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {n.driveId && (
                  <Link
                    to={`/academic/student/drives/${n.driveId}`}
                    className="px-3 py-1.5 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-[#111111]"
                  >
                    View Drive
                  </Link>
                )}
                <button
                  onClick={() => toggleRead(n.id)}
                  className="px-3 py-1.5 border border-[#D4D4D8] rounded font-mono text-[9px] font-bold uppercase hover:border-[#111111]"
                >
                  {n.read ? 'Mark Unread' : 'Mark Read'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
