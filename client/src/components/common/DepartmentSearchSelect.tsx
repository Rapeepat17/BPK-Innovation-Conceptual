import { useEffect, useMemo, useRef, useState } from "react";
import type { DepartmentSummary } from "../../types/auth";

interface DepartmentSearchSelectProps {
  id?: string;
  departments: DepartmentSummary[];
  value: string;
  onChange: (departmentId: string) => void;
  placeholder?: string;
  inputClassName?: string;
  fallbackLabel?: string;
}

export default function DepartmentSearchSelect({
  id,
  departments,
  value,
  onChange,
  placeholder = "หน่วยงาน",
  inputClassName,
  fallbackLabel,
}: DepartmentSearchSelectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedDepartment = useMemo(
    () => departments.find((d) => String(d.departmentId) === value) ?? null,
    [departments, value]
  );

  const [query, setQuery] = useState(
    selectedDepartment?.departmentName ?? (value && fallbackLabel ? fallbackLabel : "")
  );
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (selectedDepartment) {
      setQuery(selectedDepartment.departmentName);
    } else if (value && fallbackLabel) {
      setQuery(fallbackLabel);
    } else if (!value) {
      setQuery((prev) => (isOpen ? prev : ""));
    }
  }, [selectedDepartment, value, fallbackLabel, isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        if (!value) {
          setQuery("");
        } else if (selectedDepartment) {
          setQuery(selectedDepartment.departmentName);
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [value, selectedDepartment]);

  const trimmedQuery = query.trim().toLowerCase();

  const filteredDepartments = useMemo(() => {
    if (!trimmedQuery) return [];
    return departments.filter(
      (dept) =>
        dept.departmentName.toLowerCase().includes(trimmedQuery) ||
        dept.departmentCode.toLowerCase().includes(trimmedQuery)
    );
  }, [departments, trimmedQuery]);

  const showDropdown = isOpen && trimmedQuery.length > 0;

  function handleInputChange(nextValue: string) {
    setQuery(nextValue);
    setIsOpen(nextValue.trim().length > 0);
    if (value) {
      onChange("");
    }
  }

  function handleSelect(dept: DepartmentSummary) {
    onChange(String(dept.departmentId));
    setQuery(dept.departmentName);
    setIsOpen(false);
  }

  function handleClear() {
    onChange("");
    setQuery("");
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <input
        id={id}
        type="text"
        value={query}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={() => {
          if (query.trim().length > 0 && !value) {
            setIsOpen(true);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setIsOpen(false);
          }
          if (e.key === "Enter" && showDropdown) {
            e.preventDefault();
            if (filteredDepartments.length === 1) {
              handleSelect(filteredDepartments[0]);
            }
          }
        }}
        placeholder={placeholder}
        aria-label="หน่วยงาน"
        autoComplete="off"
        className={
          inputClassName ??
          "h-10 w-full rounded-xl border border-slate-200 bg-white pr-9 pl-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
        }
      />

      {query && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="ล้างหน่วยงานที่เลือก"
          className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      )}

      {showDropdown && (
        <div className="absolute z-30 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
          {filteredDepartments.length === 0 ? (
            <div className="px-3.5 py-2.5 text-xs text-slate-400">
              ไม่พบหน่วยงานที่ตรงกับ &ldquo;{query.trim()}&rdquo;
            </div>
          ) : (
            filteredDepartments.map((dept) => (
              <button
                key={dept.departmentId}
                type="button"
                onClick={() => handleSelect(dept)}
                className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-sm text-slate-800 transition hover:bg-slate-100"
              >
                <span>{dept.departmentName}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
