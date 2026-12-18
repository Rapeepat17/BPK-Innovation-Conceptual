import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createAdminProjectType,
  deleteAdminProjectType,
  fetchAdminProjectTypes,
} from "../../../../services/adminProjectTypeService";
import type { AdminProjectTypeItem } from "../../../../types/adminProjectType";
import { isSimilarName, normalizeName } from "../../../../utils/nameSimilarity";
import ProjectTypeList from "./components/ProjectTypeList";

export default function ProjectTypesSettingsTab() {
  const [projectTypes, setProjectTypes] = useState<AdminProjectTypeItem[]>([]);
  const [newTypeName, setNewTypeName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProjectTypes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAdminProjectTypes();
      setProjectTypes(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดรายชื่อประเภทโครงการได้"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjectTypes();
  }, [loadProjectTypes]);

  const filteredProjectTypes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projectTypes;
    return projectTypes.filter((item) =>
      item.typeName.toLowerCase().includes(q)
    );
  }, [projectTypes, searchQuery]);

  const normalizedInput = useMemo(() => normalizeName(newTypeName), [newTypeName]);

  const exactDuplicate = useMemo(() => {
    if (!normalizedInput) return null;
    return (
      projectTypes.find((item) => normalizeName(item.typeName) === normalizedInput) ??
      null
    );
  }, [projectTypes, normalizedInput]);

  const similarProjectTypes = useMemo(() => {
    if (!normalizedInput || exactDuplicate) return [];
    return projectTypes
      .filter((item) => isSimilarName(normalizedInput, normalizeName(item.typeName)))
      .slice(0, 5);
  }, [projectTypes, normalizedInput, exactDuplicate]);

  async function handleAddProjectType(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = newTypeName.trim().replace(/\s+/g, " ");
    if (!trimmed || exactDuplicate) return;

    setSubmitting(true);
    setError(null);
    try {
      const created = await createAdminProjectType(trimmed);
      setProjectTypes((prev) => {
        const exists = prev.some((item) => item.projectTypeId === created.projectTypeId);
        return exists ? prev : [...prev, created];
      });
      setNewTypeName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "เพิ่มประเภทโครงการไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteProjectType(target: AdminProjectTypeItem) {
    setDeletingId(target.projectTypeId);
    setError(null);
    try {
      await deleteAdminProjectType(target.projectTypeId);
      setProjectTypes((prev) =>
        prev.filter((item) => item.projectTypeId !== target.projectTypeId)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "ลบประเภทโครงการไม่สำเร็จ");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">
          ประเภทโครงการ ({projectTypes.length})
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
            placeholder="ค้นหาประเภทโครงการ..."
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
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-4 py-2.5 text-sm font-medium text-[#C62845]">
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

      <form onSubmit={handleAddProjectType} className="mt-4 flex flex-wrap gap-3">
        <input
          type="text"
          value={newTypeName}
          onChange={(e) => setNewTypeName(e.target.value)}
          placeholder="ระบุชื่อประเภทโครงการใหม่..."
          maxLength={150}
          className="min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
        />
        <button
          type="submit"
          disabled={submitting || !normalizedInput || Boolean(exactDuplicate)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#142B49] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-[#1D3B60] disabled:cursor-not-allowed disabled:opacity-50"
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
          {submitting ? "กำลังเพิ่ม..." : "เพิ่มประเภทโครงการ"}
        </button>
      </form>

      {exactDuplicate && (
        <div className="mt-3 rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-4 py-2.5 text-xs font-medium text-[#C62845]">
          มีประเภทโครงการ &ldquo;{exactDuplicate.typeName}&rdquo; อยู่ในระบบแล้ว ไม่สามารถเพิ่มซ้ำได้
        </div>
      )}

      {!exactDuplicate && similarProjectTypes.length > 0 && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
          <span className="font-semibold">พบประเภทโครงการที่ชื่อคล้ายกัน:</span>{" "}
          {similarProjectTypes.map((t) => t.typeName).join(", ")}{" "}
          <span className="text-amber-700">— หากเป็นคนละประเภทสามารถกดเพิ่มต่อได้</span>
        </div>
      )}

      <div className="mt-5">
        <ProjectTypeList
          projectTypes={filteredProjectTypes}
          loading={loading}
          deletingId={deletingId}
          hasSearch={Boolean(searchQuery.trim())}
          onDelete={(item) => void handleDeleteProjectType(item)}
        />
      </div>
    </div>
  );
}
