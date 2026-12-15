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
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2.5">
          <span className="h-[2px] w-5 rounded-full bg-[#C59B43]" />
          <p className="text-xs font-semibold tracking-wider text-[#9E7829] uppercase">
            {eyebrow}
          </p>
        </div>
        <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0F1C33] sm:text-[32px] sm:leading-tight">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5B6B82] sm:text-[15px]">
          {description}
        </p>
      </div>

      {badge && <div className="shrink-0">{badge}</div>}
    </div>
  );
}
