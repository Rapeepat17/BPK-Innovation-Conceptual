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
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2.5">
          <span className="h-[3px] w-6 rounded-full bg-[#C62845]" />
          <p className="text-xs font-semibold tracking-wider text-[#C62845] uppercase">
            {eyebrow}
          </p>
        </div>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#142B49] sm:text-[30px] sm:leading-tight">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B] sm:text-[15px]">
          {description}
        </p>
      </div>

      {badge && <div className="shrink-0">{badge}</div>}
    </div>
  );
}
