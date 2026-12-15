import type { ProjectTypeBreakdownItem } from "./dashboardTypes";
import { useCountUp } from "./useCountUp";

interface ProjectTypeBreakdownCardProps {
  projectTypes: ProjectTypeBreakdownItem[];
}

const TYPE_STYLES = [
  {
    bar: "bg-gradient-to-r from-[#0A1B36] to-[#173A6E]",
    dot: "bg-[#102A50]",
  },
  {
    bar: "bg-[#2563EB]",
    dot: "bg-[#2563EB]",
  },
  {
    bar: "bg-[#059669]",
    dot: "bg-[#059669]",
  },
  {
    bar: "bg-[#C59B43]",
    dot: "bg-[#C59B43]",
  },
  {
    bar: "bg-[#D92638]",
    dot: "bg-[#D92638]",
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
    <div className="group rounded-2xl bg-[#F6F8FC] p-4.5 transition-all duration-200 hover:bg-white hover:shadow-[0_10px_26px_-14px_rgba(10,27,54,0.16)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
            <p className="truncate text-sm font-bold text-[#0F1C33]">
              {title}
            </p>
          </div>
          <p className="mt-1 truncate pl-4 text-xs font-medium text-[#5B6B82]">
            {subtitle}
          </p>
        </div>
        <span className="shrink-0 text-xl font-bold text-[#0F1C33] tabular-nums">
          {animatedCount}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80">
          <div
            className={`h-full rounded-full ${style.bar} transition-all duration-500`}
            style={{
              width:
                item.count > 0 ? `${Math.max(5, item.percentage)}%` : "0%",
            }}
          />
        </div>
        <span className="shrink-0 text-xs font-semibold text-[#5B6B82] tabular-nums">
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
    <div className="bpk-card p-6 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FBF6EC] text-[#9E7829]">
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
          <div>
            <h2 className="text-base font-bold tracking-tight text-[#0F1C33]">
              แยกผลงานตามประเภทงาน
            </h2>
            <p className="text-xs text-[#5B6B82]">
              สัดส่วนโครงการแบ่งตามหมวดหมู่คุณภาพ
            </p>
          </div>
        </div>

        <span className="rounded-full bg-[#FBF6EC] px-3 py-1 text-xs font-bold text-[#8C691F] tabular-nums">
          {projectTypes.length} ประเภท
        </span>
      </div>

      <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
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
