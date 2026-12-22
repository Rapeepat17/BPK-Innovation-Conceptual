import type { AdminProjectDetail } from "../../../../types/adminProject";

interface AdminReviewProgressCardProps {
  project: AdminProjectDetail;
}

export default function AdminReviewProgressCard({
  project,
}: AdminReviewProgressCardProps) {
  const cycle = project.latestCycle;
  const workingTeams = cycle?.workingTeams ?? [];
  const isActiveReviewStage =
    cycle != null &&
    (cycle.currentStage === "PLAN" || cycle.currentStage === "STUDY") &&
    (cycle.cycleStatus === "PENDING_REVIEW" ||
      cycle.cycleStatus === "IN_PROGRESS");

  if (!isActiveReviewStage || workingTeams.length === 0) {
    return null;
  }

  const latestRound =
    cycle.activeReviewRound !== undefined
      ? cycle.activeReviewRound
      : (cycle.reviewRounds.find(
          (r) => r.reviewStage === cycle.currentStage && r.status !== "CANCELLED"
        ) ?? null);

  if (!latestRound) {
    return null;
  }

  const requiredCount = workingTeams.length;
  const completedReviews = latestRound.reviews.filter((r) =>
    Boolean(r.reviewedAt || r.decision)
  );
  const completedCount = completedReviews.length;
  const progressPercent = Math.min(
    100,
    Math.round((completedCount / requiredCount) * 100)
  );
  const roundLabel = latestRound.versionLabel.replace(/_/g, " ");
  const titleText =
    latestRound.reviewStage === "STUDY"
      ? "ความคืบหน้าการตรวจและประเมิน (STUDY)"
      : "ความคืบหน้าการพิจารณาแผนงาน (PLAN)";

  return (
    <div className="mt-3.5 border-t border-slate-100 pt-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="text-xs font-bold text-[#142B49]">{titleText}</p>
          <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {roundLabel}
          </span>
        </div>
        <span className="text-xs font-bold text-slate-700">
          พิจารณาแล้ว {completedCount} / {requiredCount} คน
        </span>
      </div>

      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {workingTeams.map((wt) => {
          const rev = latestRound.reviews.find((r) => {
            const revUserId = r.reviewer.userId ?? r.reviewerId;
            return revUserId
              ? revUserId === wt.user.userId
              : r.reviewer.fullName === wt.user.fullName;
          });
          const isCompleted = Boolean(rev?.reviewedAt || rev?.decision);

          return (
            <span
              key={wt.user.userId}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                isCompleted
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200/90 bg-white text-slate-700"
              }`}
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isCompleted ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />
              <span>{wt.user.fullName}</span>
              <span className="text-[11px] font-medium opacity-80">
                {isCompleted ? "(ประเมินแล้ว)" : "(รอประเมิน)"}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
