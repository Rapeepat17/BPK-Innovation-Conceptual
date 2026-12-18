import { useState } from "react";
import logoBpk from "../../assets/logo-bpk.jpg";
import logoDpk from "../../assets/logo-dpk.webp";
import { useAuth } from "../../hooks/useAuth";

interface TopbarProps {
  onToggleSidebar: () => void;
}

export default function Topbar({ onToggleSidebar }: TopbarProps) {
  const { user } = useAuth();
  const [lang, setLang] = useState<"TH" | "EN">("TH");

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="inline-flex cursor-pointer items-center justify-center rounded-lg p-2 text-[#142B49] transition hover:bg-[#EAF0F6]"
          aria-label="Toggle sidebar"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="flex items-center gap-3">
          <div className="flex shrink-0 items-center gap-2.5">
            <img
              src={logoBpk}
              alt="Bangkok Hospital Phuket"
              className="h-10 w-auto object-contain mix-blend-multiply"
            />
            <img
              src={logoDpk}
              alt="Dibuk Hospital"
              className="-my-1 h-11 w-auto object-contain mix-blend-multiply"
            />
          </div>
          <div className="border-l border-[#E2E8F0] pl-3">
            <p className="text-sm font-bold leading-tight text-[#142B49]">
              BPK &amp; DPK Innovation Conceptual
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          role="group"
          aria-label="สลับภาษา"
          className="inline-flex items-center rounded-full bg-[#FCECEF] p-1 ring-1 ring-[#C62845]/20"
        >
          {(["TH", "EN"] as const).map((code) => {
            const isActive = lang === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                aria-pressed={isActive}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-all ${
                  isActive
                    ? "bg-[#C62845] text-white shadow-xs"
                    : "text-[#C62845]/80 hover:text-[#A91F39]"
                }`}
              >
                {code}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="relative inline-flex cursor-pointer items-center justify-center rounded-full p-2 text-[#142B49] transition hover:bg-[#EAF0F6]"
          aria-label="การแจ้งเตือน"
        >
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#C62845] ring-2 ring-white"
          />
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </button>

        <div className="flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F5F6F8] py-1 pl-1.5 pr-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#142B49] text-white shadow-2xs">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20a8 8 0 0 1 16 0" />
            </svg>
          </div>
          <span className="hidden text-xs font-semibold text-slate-700 sm:inline">
            {user?.fullName}
          </span>
        </div>
      </div>
    </header>
  );
}
