import type { ProjectTypeBreakdownItem } from "./dashboardTypes";
import { useCountUp } from "./useCountUp";

interface ProjectTypeBreakdownCardProps {
  projectTypes: ProjectTypeBreakdownItem[];
}

const TYPE_STYLES = [
  {
    bar: "bg-[#071c3a]",
    ring: "hover:border-slate-300",
    dot: "bg-[#071c3a]",
  },
  {
    bar: "bg-red-600",
    ring: "hover:border-red-200",
    dot: "bg-red-600",
  },
  {
    bar: "bg-emerald-600",
    ring: "hover:border-emerald-200",
    dot: "bg-emerald-600",
  },
  {
    bar: "bg-amber-500",
    ring: "hover:border-amber-200",
    dot: "bg-amber-500",
  },
  {
    bar: "bg-blue-600",
    ring: "hover:border-blue-200",
    dot: "bg-blue-600",
  },
];

function splitTypeName(typeName: string, fallbackCode: string) {
  const match = typeName.match(/^(.+?)\s*(\([^)]+\))\s*$/);
  if (match) {
    return { title: match[1].trim(), subtitle: match[2].trim() };
  }
  return { title: typeName, subtitle: fallbackCode };
}

function ProjectTypeCard({
  item,
  styleIndex,
}: {
  item: ProjectTypeBreakdownItem;
  styleIndex: number;
}) {
  const animatedCount = Math.round(useCountUp(item.count));
  const style = TYPE_STYLES[styleIndex % TYPE_STYLES.length];
  const { title, subtitle } = splitTypeName(item.typeName, item.typeCode);

  return (
    <div
      className={`group rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-xs ${style.ring}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
            <p className="truncate text-sm font-bold text-slate-900 group-hover:text-[#0b1f3b]">
              {title}
            </p>
          </div>
          <p className="mt-1 pl-4 truncate text-[11px] font-medium text-slate-400">
            {subtitle}
          </p>
        </div>
        <span className="shrink-0 text-xl font-bold tabular-nums text-slate-900">
          {animatedCount}
        </span>
      </div>

      <div className="mt-3.5 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/70">
          <div
            className={`h-full rounded-full ${style.bar} transition-all duration-500`}
            style={{
              width:
                item.count > 0 ? `${Math.max(5, item.percentage)}%` : "0%",
            }}
          />
        </div>
        <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">
          {item.percentage}%
        </span>
      </div>
    </div>
  );
}

export default function ProjectTypeBreakdownCard({
  projectTypes,
}: ProjectTypeBreakdownCardProps) {
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.06)]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-100">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </span>
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            แยกผลงานตามประเภทงาน
          </h2>
        </div>

        <span className="rounded-full border border-rose-200/70 bg-rose-50 px-3 py-1 text-xs font-bold text-red-600">
          {projectTypes.length}
        </span>
      </div>

      <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
        {projectTypes.map((item, idx) => (
          <ProjectTypeCard
            key={item.projectTypeId}
            item={item}
            styleIndex={idx}
          />
        ))}
      </div>
    </div>
  );
}
