import type { AuthUser } from "../../../../types/auth";
import { ROLE_PROFILE_META } from "./profileConfig";

interface ProfileHeaderCardProps {
  user: AuthUser;
}

export default function ProfileHeaderCard({ user }: ProfileHeaderCardProps) {
  const roleMeta = ROLE_PROFILE_META[user.role];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      {/* Top Cover Banner */}
      <div className="relative h-24 overflow-hidden bg-gradient-to-r from-[#07142b] via-[#0c2147] to-[#1e1b4b] sm:h-28">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-red-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 left-1/3 h-40 w-40 rounded-full bg-sky-500/20 blur-3xl" />

        <div className="relative flex h-full items-start justify-end p-4 sm:p-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200 backdrop-blur-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {user.isActive ? "บัญชีใช้งานปกติ" : "ระงับการใช้งาน"}
          </span>
        </div>
      </div>

      {/* Identity Row */}
      <div className="relative z-10 px-6 pb-6 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="-mt-11 flex h-22 w-22 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-gradient-to-br from-[#071c3a] to-[#12396b] text-slate-100 shadow-md sm:-mt-12">
              <svg
                className="h-full w-full"
                viewBox="0 0 100 100"
                fill="currentColor"
                aria-hidden="true"
              >
                <circle cx="50" cy="36" r="17" />
                <path d="M14 104c2-22 16-36 36-36s34 14 36 36Z" />
              </svg>
            </div>

            <div className="sm:pt-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {user.fullName}
                </h1>
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-slate-700">
                  {roleMeta.englishLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                ตำแหน่ง: {user.position || "-"}
              </p>
            </div>
          </div>
        </div>

        {/* Key Metadata Strip */}
        <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50/80 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              รหัสพนักงาน
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {user.employeeId}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50/80 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              อีเมลระบบ
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-slate-800">
              {user.email}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50/80 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              หน่วยงาน
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-slate-800">
              {user.department.departmentName} ({user.department.departmentCode})
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
