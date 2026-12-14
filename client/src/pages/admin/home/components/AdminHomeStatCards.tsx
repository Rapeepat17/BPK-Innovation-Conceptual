interface AdminHomeStatCardsProps {
  total: number;
  inProgress: number;
  awaitingAdmin: number;
  closed: number;
  isLoading: boolean;
}

export default function AdminHomeStatCards({
  total,
  inProgress,
  awaitingAdmin,
  closed,
  isLoading,
}: AdminHomeStatCardsProps) {
  const cards = [
    {
      label: "โครงการทั้งหมด",
      value: total,
      valueClass: "text-slate-900",
      iconWrapClass: "bg-slate-100 text-slate-600",
      icon: (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
    {
      label: "กำลังดำเนินการ",
      value: inProgress,
      valueClass: "text-sky-600",
      iconWrapClass: "bg-sky-50 text-sky-600",
      icon: (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
    {
      label: "รอตรวจสอบเอกสาร",
      value: awaitingAdmin,
      valueClass: "text-amber-600",
      iconWrapClass: "bg-amber-50 text-amber-600",
      icon: (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="m9 15 2 2 4-4" />
        </svg>
      ),
    },
    {
      label: "ปิด Cycle แล้ว",
      value: closed,
      valueClass: "text-emerald-600",
      iconWrapClass: "bg-emerald-50 text-emerald-600",
      icon: (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
          <path d="m9 10 2 2 4-4" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-slate-300 hover:shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              {card.label}
            </span>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${card.iconWrapClass}`}
            >
              {card.icon}
            </span>
          </div>

          <div className="mt-3">
            {isLoading ? (
              <div className="h-8 w-12 animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <p className={`text-3xl font-extrabold tracking-tight ${card.valueClass}`}>
                {card.value}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
