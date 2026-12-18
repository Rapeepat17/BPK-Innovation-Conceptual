import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchAdminCriteria,
  saveAdminCriteria,
  type CriterionItem,
  type CriterionScoreType,
  type CriterionSection,
  type RatingOption,
} from "../../../../services/adminCriteriaService";

const DEFAULT_RATING_OPTIONS: RatingOption[] = [
  { label: "ดีมาก", score: 20 },
  { label: "ดี", score: 15 },
  { label: "ปานกลาง", score: 10 },
  { label: "ควรปรับปรุง", score: 5 },
];

function getItemEffectiveMax(
  item: CriterionItem,
  scoreType: CriterionScoreType
): number {
  const opts = item.ratingOptions ?? [];
  if (scoreType === "RATING" && opts.length > 0) {
    return Math.max(...opts.map((o) => Math.max(0, Number(o.score) || 0)));
  }
  return Math.max(0, Number(item.maxScore) || 0);
}

function createTempCode(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export default function CriteriaSettingsTab() {
  const [sections, setSections] = useState<CriterionSection[]>([]);
  const [savedSnapshot, setSavedSnapshot] = useState<string>("[]");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});
  const [editingSectionIdx, setEditingSectionIdx] = useState<number | null>(
    null
  );
  const [editingItemKey, setEditingItemKey] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminCriteria();
      setSections(data);
      setSavedSnapshot(JSON.stringify(data));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถโหลดเกณฑ์การประเมินได้"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => {
      setFeedback(null);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const hasUnsavedChanges = useMemo(
    () => !isLoading && JSON.stringify(sections) !== savedSnapshot,
    [isLoading, sections, savedSnapshot]
  );

  const totalMaxScore = useMemo(
    () =>
      sections.reduce(
        (total, sec) =>
          total +
          sec.items.reduce(
            (sum, item) => sum + getItemEffectiveMax(item, sec.scoreType),
            0
          ),
        0
      ),
    [sections]
  );

  const handleAddSection = () => {
    setFeedback(null);
    const nextIdx = sections.length + 1;
    const newSection: CriterionSection = {
      criterionCode: createTempCode("SEC"),
      criterionName: `หัวข้อประเมินใหม่ ${nextIdx}`,
      description: "กำหนดคำอธิบาย คะแนนสูงสุด และลำดับการแสดงผล",
      maxScore: 0,
      scoreType: "NUMERIC",
      sortOrder: 1,
      items: [],
    };
    setSections((prev) => [newSection, ...prev]);
    setEditingSectionIdx(0);
  };

  const handleDeleteSection = (sIdx: number) => {
    setFeedback(null);
    setSections((prev) => prev.filter((_, idx) => idx !== sIdx));
    setEditingSectionIdx(null);
  };

  const handleUpdateSection = (
    sIdx: number,
    patch: Partial<CriterionSection>
  ) => {
    setFeedback(null);
    setSections((prev) =>
      prev.map((sec, idx) => (idx === sIdx ? { ...sec, ...patch } : sec))
    );
  };

  const handleAddItem = (sIdx: number) => {
    setFeedback(null);
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        const nextItem: CriterionItem = {
          criterionCode: createTempCode("CRIT"),
          criterionName: `เกณฑ์ประเมินข้อที่ ${sec.items.length + 1}`,
          description: "คำอธิบายเกณฑ์การประเมิน",
          maxScore: 10,
          scoreType: sec.scoreType,
          ratingOptions:
            sec.scoreType === "RATING"
              ? DEFAULT_RATING_OPTIONS.map((o) => ({ ...o }))
              : null,
          sortOrder: sec.items.length + 1,
        };
        return { ...sec, items: [...sec.items, nextItem] };
      })
    );
    const targetLen = sections[sIdx]?.items.length ?? 0;
    setEditingItemKey(`${sIdx}-${targetLen}`);
    setCollapsedMap((prev) => ({ ...prev, [String(sIdx)]: false }));
  };

  const handleUpdateItem = (
    sIdx: number,
    iIdx: number,
    patch: Partial<CriterionItem>
  ) => {
    setFeedback(null);
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        return {
          ...sec,
          items: sec.items.map((item, j) =>
            j === iIdx ? { ...item, ...patch } : item
          ),
        };
      })
    );
  };

  const handleDeleteItem = (sIdx: number, iIdx: number) => {
    setFeedback(null);
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        return {
          ...sec,
          items: sec.items.filter((_, j) => j !== iIdx),
        };
      })
    );
    setEditingItemKey(null);
  };

  const handleToggleScoreType = (sIdx: number, nextType: CriterionScoreType) => {
    setFeedback(null);
    setSections((prev) =>
      prev.map((sec, idx) =>
        idx === sIdx
          ? {
              ...sec,
              scoreType: nextType,
              items: sec.items.map((item) => ({
                ...item,
                scoreType: nextType,
                ratingOptions:
                  nextType === "RATING" &&
                  (!item.ratingOptions || item.ratingOptions.length === 0)
                    ? DEFAULT_RATING_OPTIONS.map((o) => ({ ...o }))
                    : item.ratingOptions,
              })),
            }
          : sec
      )
    );
  };

  const handleAddRatingOption = (sIdx: number, iIdx: number) => {
    setFeedback(null);
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        return {
          ...sec,
          items: sec.items.map((item, j) => {
            if (j !== iIdx) return item;
            const currentOpts = item.ratingOptions ?? [];
            return {
              ...item,
              ratingOptions: [
                ...currentOpts,
                { label: `ระดับ ${currentOpts.length + 1}`, score: 0 },
              ],
            };
          }),
        };
      })
    );
  };

  const handleUpdateRatingOption = (
    sIdx: number,
    iIdx: number,
    oIdx: number,
    patch: Partial<RatingOption>
  ) => {
    setFeedback(null);
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        return {
          ...sec,
          items: sec.items.map((item, j) => {
            if (j !== iIdx) return item;
            const currentOpts = item.ratingOptions ?? [];
            return {
              ...item,
              ratingOptions: currentOpts.map((opt, k) =>
                k === oIdx ? { ...opt, ...patch } : opt
              ),
            };
          }),
        };
      })
    );
  };

  const handleDeleteRatingOption = (
    sIdx: number,
    iIdx: number,
    oIdx: number
  ) => {
    setFeedback(null);
    setSections((prev) =>
      prev.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        return {
          ...sec,
          items: sec.items.map((item, j) => {
            if (j !== iIdx) return item;
            const currentOpts = item.ratingOptions ?? [];
            if (currentOpts.length <= 1) return item;
            return {
              ...item,
              ratingOptions: currentOpts.filter((_, k) => k !== oIdx),
            };
          }),
        };
      })
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const saved = await saveAdminCriteria(sections);
      setSections(saved);
      setSavedSnapshot(JSON.stringify(saved));
      setEditingSectionIdx(null);
      setEditingItemKey(null);
      setFeedback("บันทึกเกณฑ์การประเมินเรียบร้อยแล้ว");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ไม่สามารถบันทึกเกณฑ์การประเมินได้"
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-12 animate-pulse rounded-2xl bg-white" />
        <div className="h-80 animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-semibold text-slate-600">
          คะแนนรวมสูงสุด:{" "}
          <span className="font-bold text-slate-900">{totalMaxScore}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleAddSection}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
          >
            <svg
              className="h-3.5 w-3.5 text-slate-500"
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
            เพิ่มหัวข้อ
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSave()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1D3B60] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            {isSaving ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </div>
      </div>

      {hasUnsavedChanges && (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
          <svg
            className="h-4 w-4 shrink-0 text-amber-600"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>
            มีการแก้ไขเกณฑ์ที่ยังไม่ได้บันทึก กรุณากดปุ่ม &ldquo;บันทึก&rdquo;
            เพื่อนำไปใช้งานจริง
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] px-4 py-3 text-xs font-semibold text-[#C62845]">
          {error}
        </div>
      )}

      {feedback && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="ปิดการแจ้งเตือน"
            className="cursor-pointer text-sm leading-none font-bold text-emerald-600 transition hover:text-emerald-900"
          >
            ×
          </button>
        </div>
      )}

      {/* Sections */}
      {sections.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="text-sm font-semibold text-slate-600">
            ยังไม่มีหัวข้อเกณฑ์การประเมิน
          </p>
          <p className="mt-1 text-xs text-slate-400">
            กดปุ่ม “+ เพิ่มหัวข้อ” หรือ “ค่าเริ่มต้น” เพื่อเริ่มต้น
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {sections.map((section, sIdx) => {
            const sectionMax = section.items.reduce(
              (sum, item) => sum + getItemEffectiveMax(item, section.scoreType),
              0
            );
            const isCollapsed = Boolean(collapsedMap[String(sIdx)]);
            const isEditingSection = editingSectionIdx === sIdx;

            return (
              <section
                key={section.criterionCode + sIdx}
                className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6"
              >
                {/* Section Header */}
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1">
                    {isEditingSection ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={section.criterionName}
                          onChange={(e) =>
                            handleUpdateSection(sIdx, {
                              criterionName: e.target.value,
                            })
                          }
                          placeholder="ชื่อหัวข้อประเมิน..."
                          className="w-full rounded-xl border border-blue-400 bg-white px-3 py-1.5 text-sm font-bold text-slate-900 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={section.description ?? ""}
                          onChange={(e) =>
                            handleUpdateSection(sIdx, {
                              description: e.target.value,
                            })
                          }
                          placeholder="คำอธิบายหัวข้อ..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 focus:border-blue-400 focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setEditingSectionIdx(null)}
                          className="cursor-pointer rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-semibold text-white"
                        >
                          เสร็จสิ้น
                        </button>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-bold text-slate-900">
                            {section.criterionName}
                          </h2>
                          <button
                            type="button"
                            onClick={() => setEditingSectionIdx(sIdx)}
                            title="แก้ไขหัวข้อ"
                            className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          >
                            <svg
                              className="h-3.5 w-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                          </button>
                        </div>
                        {section.description && (
                          <p className="mt-1 text-xs text-slate-400">
                            {section.description}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Section Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      คะแนนรวมสูงสุด:{" "}
                      <span className="font-bold text-slate-900">
                        {sectionMax}
                      </span>
                    </span>

                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                      <button
                        type="button"
                        onClick={() => handleToggleScoreType(sIdx, "NUMERIC")}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                          section.scoreType === "NUMERIC"
                            ? "bg-[#142B49] text-white shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        ตัวเลข
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleScoreType(sIdx, "RATING")}
                        className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                          section.scoreType === "RATING"
                            ? "bg-[#142B49] text-white shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        ระดับคุณภาพ
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddItem(sIdx)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      + เพิ่มข้อ
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedMap((prev) => ({
                          ...prev,
                          [String(sIdx)]: !isCollapsed,
                        }))
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      <span>{isCollapsed ? "⌄" : "⌃"}</span>
                      <span>{isCollapsed ? "ขยาย" : "ย่อ"}</span>
                    </button>

                    {sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSection(sIdx)}
                        title="ลบหัวข้อ"
                        className="cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-[#C62845]"
                      >
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                {/* Criteria Items */}
                {!isCollapsed && (
                  <div className="mt-5 space-y-3">
                    {section.items.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-8 text-center text-xs text-slate-400">
                        ยังไม่มีเกณฑ์ย่อยในหัวข้อนี้ กดปุ่ม “+ เพิ่มข้อ” เพื่อเพิ่มเกณฑ์
                      </div>
                    ) : (
                      section.items.map((item, iIdx) => {
                        const itemKey = `${sIdx}-${iIdx}`;
                        const isEditingItem = editingItemKey === itemKey;

                        return (
                          <div
                            key={item.criterionCode + iIdx}
                            className="space-y-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 transition hover:border-slate-300"
                          >
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                              <div className="min-w-0 flex-1">
                                {isEditingItem ? (
                                  <div className="space-y-2">
                                    <input
                                      type="text"
                                      value={item.criterionName}
                                      onChange={(e) =>
                                        handleUpdateItem(sIdx, iIdx, {
                                          criterionName: e.target.value,
                                        })
                                      }
                                      placeholder="ชื่อเกณฑ์ประเมิน..."
                                      className="w-full rounded-xl border border-blue-400 bg-white px-3 py-1.5 text-sm font-bold text-slate-900 focus:outline-none"
                                    />
                                    <input
                                      type="text"
                                      value={item.description ?? ""}
                                      onChange={(e) =>
                                        handleUpdateItem(sIdx, iIdx, {
                                          description: e.target.value,
                                        })
                                      }
                                      placeholder="คำอธิบายเกณฑ์ประเมิน..."
                                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 focus:border-blue-400 focus:bg-white focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setEditingItemKey(null)}
                                      className="cursor-pointer rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-semibold text-white"
                                    >
                                      เสร็จสิ้น
                                    </button>
                                  </div>
                                ) : (
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <h3 className="text-sm font-bold text-slate-900">
                                        {iIdx + 1}. {item.criterionName}
                                      </h3>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setEditingItemKey(itemKey)
                                        }
                                        title="แก้ไขเกณฑ์"
                                        className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                      >
                                        <svg
                                          className="h-3.5 w-3.5"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        >
                                          <path d="M12 20h9" />
                                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                                        </svg>
                                      </button>
                                    </div>
                                    {item.description && (
                                      <p className="mt-0.5 text-xs text-slate-400">
                                        {item.description}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>

                              <div className="flex shrink-0 items-center gap-3">
                                {section.scoreType === "NUMERIC" ? (
                                  <label className="flex items-center gap-2 text-xs text-slate-500">
                                    <span>คะแนนสูงสุด:</span>
                                    <input
                                      type="number"
                                      min={0}
                                      max={999}
                                      value={item.maxScore}
                                      onChange={(e) =>
                                        handleUpdateItem(sIdx, iIdx, {
                                          maxScore: Math.max(
                                            0,
                                            Number(e.target.value) || 0
                                          ),
                                        })
                                      }
                                      className="h-9 w-20 rounded-xl border border-slate-200 bg-white px-2.5 text-center text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                                    />
                                  </label>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleAddRatingOption(sIdx, iIdx)
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                  >
                                    + เพิ่มระดับ
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleDeleteItem(sIdx, iIdx)}
                                  title="ลบเกณฑ์"
                                  className="cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-[#C62845]"
                                >
                                  <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                  </svg>
                                </button>
                              </div>
                            </div>

                            {section.scoreType === "RATING" && (
                              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                                {(item.ratingOptions ?? []).map(
                                  (opt, oIdx) => (
                                    <div
                                      key={oIdx}
                                      className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/50 px-3 py-1.5"
                                    >
                                      <input
                                        type="text"
                                        value={opt.label}
                                        onChange={(e) =>
                                          handleUpdateRatingOption(
                                            sIdx,
                                            iIdx,
                                            oIdx,
                                            { label: e.target.value }
                                          )
                                        }
                                        aria-label="ชื่อระดับคุณภาพ"
                                        className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
                                      />
                                      <input
                                        type="number"
                                        min={0}
                                        max={999}
                                        value={opt.score}
                                        onChange={(e) =>
                                          handleUpdateRatingOption(
                                            sIdx,
                                            iIdx,
                                            oIdx,
                                            {
                                              score: Math.max(
                                                0,
                                                Number(e.target.value) || 0
                                              ),
                                            }
                                          )
                                        }
                                        aria-label="คะแนนระดับคุณภาพ"
                                        className="h-7 w-14 rounded-lg border border-slate-200 bg-white px-1.5 text-center text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                                      />
                                      {(item.ratingOptions?.length ?? 0) >
                                        1 && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleDeleteRatingOption(
                                              sIdx,
                                              iIdx,
                                              oIdx
                                            )
                                          }
                                          title="ลบระดับ"
                                          className="cursor-pointer text-xs font-bold text-slate-400 transition hover:text-[#C62845]"
                                        >
                                          ×
                                        </button>
                                      )}
                                    </div>
                                  )
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
