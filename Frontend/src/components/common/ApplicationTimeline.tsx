import type { ApplicationStatusHistory } from '../../types';
import { STATUS_LABELS } from '../../utils';
import { formatDateTime } from '../../utils';

interface ApplicationTimelineProps {
  history: ApplicationStatusHistory[];
}

export function ApplicationTimeline({ history }: ApplicationTimelineProps) {
  return (
    <div className="space-y-0">
      {history.map((h, i) => (
        <div key={i} className="flex gap-4">
          {/* Dot + line */}
          <div className="flex flex-col items-center">
            <div className={`w-3 h-3 rounded-full border-2 flex-shrink-0 mt-1 ${
              i === history.length - 1 ? 'bg-[#111111] border-[#111111]' : 'bg-white border-[#111111]'
            }`} />
            {i < history.length - 1 && (
              <div className="w-px flex-1 bg-[#E4E4E7] my-1" style={{ minHeight: 24 }} />
            )}
          </div>
          {/* Content */}
          <div className={`pb-5 ${i === history.length - 1 ? '' : ''}`}>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-mono text-[10px] font-bold tracking-wider uppercase text-[#111111]">
                {STATUS_LABELS[h.status]}
              </span>
            </div>
            {h.note && <p className="text-xs text-[#52525B] leading-relaxed mb-1">{h.note}</p>}
            <div className="font-mono text-[9px] text-[#52525B]">{formatDateTime(h.timestamp)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
