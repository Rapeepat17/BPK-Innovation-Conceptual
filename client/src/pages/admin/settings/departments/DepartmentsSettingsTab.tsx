import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createAdminDepartment,
  deleteAdminDepartment,
  fetchAdminDepartments,
} from "../../../../services/adminDepartmentService";
import type { AdminDepartmentItem } from "../../../../types/adminDepartment";
import DepartmentList from "./components/DepartmentList";

function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function levenshteinDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  for (let i = 0; i < rows; i += 1) dp[i][0] = i;
  for (let j = 0; j < cols; j += 1) dp[0][j] = j;

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[a.length][b.length];
}

function isSimilarDepartmentName(inputNorm: string, targetNorm: string): boolean {
  if (inputNorm.length < 2 || inputNorm === targetNorm) return false;
  if (targetNorm.includes(inputNorm) || inputNorm.includes(targetNorm)) return true;

  if (inputNorm.length >= 4 && levenshteinDistance(inputNorm, targetNorm) <= 2) {
    return true;
  }

  const inputWords = inputNorm.split(" ").filter((w) => w.length >= 3);
  const targetWords = targetNorm.split(" ").filter((w) => w.length >= 3);
  return inputWords.some((word) => targetWords.includes(word));
}

export default function DepartmentsSettingsTab() {
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
  const [newDepartmentName, setNewDepartmentName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAdminDepartments();
      setDepartments(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ไม่สามารถโหลดรายชื่อแผนกได้");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  const normalizedInput = useMemo(
    () => normalizeName(newDepartmentName),
    [newDepartmentName]
  );

  const exactDuplicate = useMemo(() => {
    if (!normalizedInput) return null;
    return (
      departments.find((item) => normalizeName(item.departmentName) === normalizedInput) ??
      null
    );
  }, [departments, normalizedInput]);

  const similarDepartments = useMemo(() => {
    if (!normalizedInput || exactDuplicate) return [];
    return departments
      .filter((item) =>
        isSimilarDepartmentName(normalizedInput, normalizeName(item.departmentName))
      )
      .slice(0, 5);
  }, [departments, normalizedInput, exactDuplicate]);

  async function handleAddDepartment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = newDepartmentName.trim().replace(/\s+/g, " ");
    if (!trimmed || exactDuplicate) return;

    setSubmitting(true);
    setError(null);
    try {
      const created = await createAdminDepartment(trimmed);
      setDepartments((prev) => {
        const exists = prev.some((d) => d.departmentId === created.departmentId);
        return exists ? prev : [...prev, created];
      });
      setNewDepartmentName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "เพิ่มแผนกไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteDepartment(target: AdminDepartmentItem) {
    setDeletingId(target.departmentId);
    setError(null);
    try {
      await deleteAdminDepartment(target.departmentId);
      setDepartments((prev) =>
        prev.filter((item) => item.departmentId !== target.departmentId)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "ลบแผนกไม่สำเร็จ");
    } finally {
      setDeletingId(null);
    }
  }

  const filteredDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter((item) =>
      item.departmentName.toLowerCase().includes(q)
    );
  }, [departments, searchQuery]);

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">
          รายชื่อแผนก / หน่วยงาน ({departments.length})
        </h2>

        <div className="relative w-full sm:w-72">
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
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อแผนก..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-8 pl-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-3 focus:ring-blue-100"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 hover:text-slate-600"
              aria-label="ล้างคำค้นหา"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="cursor-pointer text-xs font-semibold underline"
          >
            ปิด
          </button>
        </div>
      )}

      <form onSubmit={handleAddDepartment} className="mt-4 flex flex-wrap gap-3">
        <input
          type="text"
          value={newDepartmentName}
          onChange={(e) => setNewDepartmentName(e.target.value)}
          placeholder="ระบุชื่อแผนกใหม่..."
          maxLength={150}
          className="min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
        />
        <button
          type="submit"
          disabled={submitting || !normalizedInput || Boolean(exactDuplicate)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          {submitting ? "กำลังเพิ่ม..." : "เพิ่มแผนก"}
        </button>
      </form>

      {exactDuplicate && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          มีแผนก &ldquo;{exactDuplicate.departmentName}&rdquo; อยู่ในระบบแล้ว ไม่สามารถเพิ่มซ้ำได้
        </div>
      )}

      {!exactDuplicate && similarDepartments.length > 0 && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
          <span className="font-semibold">พบแผนกที่ชื่อคล้ายกัน:</span>{" "}
          {similarDepartments.map((d) => d.departmentName).join(", ")}{" "}
          <span className="text-amber-700">— หากเป็นคนละแผนกสามารถกดเพิ่มต่อได้</span>
        </div>
      )}

      <div className="mt-5">
        <DepartmentList
          departments={filteredDepartments}
          loading={loading}
          deletingId={deletingId}
          hasSearch={Boolean(searchQuery.trim())}
          onDelete={(dept) => void handleDeleteDepartment(dept)}
        />
      </div>
    </div>
  );
}
