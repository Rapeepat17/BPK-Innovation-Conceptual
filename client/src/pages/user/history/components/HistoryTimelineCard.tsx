import type { ProjectDetailStatusHistory } from "../../../../types/userProject";
import {
  formatThaiDateTime,
  getActorRoleBadge,
} from "../../../../utils/projectHelpers";

interface HistoryTimelineCardProps {
  histories: ProjectDetailStatusHistory[];
}

export default function HistoryTimelineCard({
  histories,
}: HistoryTimelineCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <svg
            className="h-4 w-4 text-rose-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M12 7v5l4 2" />
          </svg>
          <span>ลำดับเหตุการณ์ของโครงการ ({histories.length} รายการ)</span>
        </div>

        <span className="text-xs text-slate-400">เรียงจากล่าสุดไปเก่าสุด</span>
      </div>

      <div className="p-5 sm:p-6">
        {histories.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            ยังไม่มีบันทึกการเปลี่ยนสถานะ
          </p>
        ) : (
          <ol className="relative space-y-5 border-l-2 border-slate-200/80 pl-5">
            {histories.map((item, idx) => {
              const actorBadge = getActorRoleBadge(item.actorRole);
              return (
                <li key={item.statusHistoryId} className="relative">
                  <span
                    className={`absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                      idx === 0 ? "bg-[#142B49]" : "bg-slate-300"
                    }`}
                  />
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-bold text-slate-900">
                        {item.actionLabel}
                      </p>
                      {item.changeReason && (
                        <p className="mt-1 whitespace-pre-line break-words text-xs leading-relaxed text-slate-600">
                          {item.changeReason}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${actorBadge.className}`}
                        >
                          {actorBadge.label}
                        </span>
                        {item.changedByUser?.fullName && (
                          <span className="text-slate-500">
                            {item.changedByUser.fullName}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="shrink-0 text-xs text-slate-400">
                      {formatThaiDateTime(item.createdAt)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
