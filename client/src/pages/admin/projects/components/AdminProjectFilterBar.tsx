import type { ProjectTypeSummary } from "../../../../types/userProject";
import { ADMIN_PROJECT_STATUS_OPTIONS } from "../../../../utils/adminProjectHelpers";

interface AdminProjectFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  projectTypes: ProjectTypeSummary[];
  projectTypeFilter: string;
  onProjectTypeChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
}

interface FilterSelectProps {
  ariaLabel: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}

function FilterSelect({
  ariaLabel,
  value,
  onChange,
  options,
}: FilterSelectProps) {
  return (
    <div className="relative">
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-4 text-sm text-slate-700 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <svg
        className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m7 15 5 5 5-5" />
        <path d="m7 9 5-5 5 5" />
      </svg>
    </div>
  );
}

export default function AdminProjectFilterBar({
  searchQuery,
  onSearchChange,
  projectTypes,
  projectTypeFilter,
  onProjectTypeChange,
  statusFilter,
  onStatusChange,
}: AdminProjectFilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <svg
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="ค้นหารหัส ชื่อผลงาน หน่วยงาน ผู้ส่ง..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:shrink-0 lg:items-center">
          <div className="lg:w-52">
            <FilterSelect
              ariaLabel="กรองตามประเภทผลงาน"
              value={projectTypeFilter}
              onChange={onProjectTypeChange}
              options={[
                { value: "", label: "ทุกประเภทผลงาน" },
                ...projectTypes.map((projectType) => ({
                  value: String(projectType.projectTypeId),
                  label: projectType.typeName,
                })),
              ]}
            />
          </div>

          <div className="lg:w-60">
            <FilterSelect
              ariaLabel="กรองตามสถานะโครงการ"
              value={statusFilter}
              onChange={onStatusChange}
              options={[
                {
                  value: "",
                  label: `ทุกสถานะ (${ADMIN_PROJECT_STATUS_OPTIONS.length} สถานะ)`,
                },
                ...ADMIN_PROJECT_STATUS_OPTIONS.map((option) => ({
                  value: option.key,
                  label: option.label,
                })),
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
