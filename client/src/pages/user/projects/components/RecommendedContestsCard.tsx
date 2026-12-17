import { isCycleClosed } from "../../../../utils/projectHelpers";

interface RecommendedContestsCardProps {
  cycle:
    | {
        currentStage?: string;
        cycleStatus?: string;
        recommendedContests?: string[] | null;
      }
    | null
    | undefined;
}

export default function RecommendedContestsCard({
  cycle,
}: RecommendedContestsCardProps) {
  const contests = cycle?.recommendedContests ?? [];
  if (!isCycleClosed(cycle) || contests.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 px-4 py-3.5">
      <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
        <svg
          className="h-4 w-4 shrink-0 text-amber-600"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
        <span>เวทีประกวดที่ Admin แนะนำ</span>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-2">
        {contests.map((stage) => (
          <span
            key={stage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-1 text-xs font-semibold text-amber-900 shadow-2xs"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            {stage}
          </span>
        ))}
      </div>
    </div>
  );
}
