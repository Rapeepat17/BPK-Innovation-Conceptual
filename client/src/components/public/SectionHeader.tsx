import type { ReactNode } from "react";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  badge?: ReactNode;
}

export default function SectionHeader({
  eyebrow,
  title,
  description,
  badge,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-red-600">
          <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
          <span>{eyebrow}</span>
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0b1f3b] sm:text-[28px]">
          {title}
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      </div>

      {badge && <div className="shrink-0">{badge}</div>}
    </div>
  );
}
