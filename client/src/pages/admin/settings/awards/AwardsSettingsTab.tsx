import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AWARD_TIER_META,
  loadAwards,
  resetAwards,
  saveAwards,
  type AwardItem,
  type AwardTier,
} from "../../../public/awards/awardsData";

interface AwardFormState {
  awardTitle: string;
  awardTier: AwardTier;
  levelLabel: string;
  eventName: string;
  year: number;
  projectCode: string;
  projectTitle: string;
  departmentName: string;
  teamLead: string;
  summary: string;
  imageUrl: string;
  isPublished: boolean;
}

const EMPTY_FORM: AwardFormState = {
  awardTitle: "",
  awardTier: "GOLD",
  levelLabel: "ระดับโรงพยาบาล",
  eventName: "",
  year: new Date().getFullYear(),
  projectCode: "",
  projectTitle: "",
  departmentName: "",
  teamLead: "",
  summary: "",
  imageUrl: "",
  isPublished: true,
};

export default function AwardsSettingsTab() {
  const [awards, setAwards] = useState<AwardItem[]>(() => loadAwards());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AwardFormState>(EMPTY_FORM);

  const updateAndPersist = (next: AwardItem[]) => {
    setAwards(next);
    saveAwards(next);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (item: AwardItem) => {
    setEditingId(item.id);
    setForm({
      awardTitle: item.awardTitle,
      awardTier: item.awardTier,
      levelLabel: item.levelLabel,
      eventName: item.eventName,
      year: item.year,
      projectCode: item.projectCode,
      projectTitle: item.projectTitle,
      departmentName: item.departmentName,
      teamLead: item.teamLead,
      summary: item.summary,
      imageUrl: item.imageUrl ?? "",
      isPublished: item.isPublished,
    });
    setIsModalOpen(true);
  };

  const handleImageFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedImage = form.imageUrl.trim() || undefined;

    if (editingId) {
      const next = awards.map((item) =>
        item.id === editingId
          ? { ...item, ...form, imageUrl: cleanedImage }
          : item
      );
      updateAndPersist(next);
    } else {
      const newItem: AwardItem = {
        id: `award-${Date.now()}`,
        ...form,
        imageUrl: cleanedImage,
      };
      updateAndPersist([newItem, ...awards]);
    }

    setIsModalOpen(false);
  };

  const handleTogglePublish = (id: string) => {
    const next = awards.map((item) =>
      item.id === id ? { ...item, isPublished: !item.isPublished } : item
    );
    updateAndPersist(next);
  };

  const handleDelete = (id: string) => {
    updateAndPersist(awards.filter((item) => item.id !== id));
  };

  const handleReset = () => {
    setAwards(resetAwards());
  };

  const publishedCount = awards.filter((a) => a.isPublished).length;

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bpk-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-[#142B49]">
              จัดการรางวัลที่ได้รับ
            </h2>
            <span className="rounded-full bg-[#FCECEF] px-2.5 py-0.5 text-xs font-semibold text-[#D6294B]">
              โหมดข้อมูลจำลอง (Mock)
            </span>
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            เพิ่ม แก้ไข หรือเปิด/ปิดการแสดงผลรางวัลบนหน้า{" "}
            <Link
              to="/awards"
              target="_blank"
              className="font-semibold text-[#142B49] underline underline-offset-2 hover:text-[#D6294B]"
            >
              /awards
            </Link>{" "}
            (เผยแพร่แล้ว {publishedCount} จาก {awards.length} รายการ)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="cursor-pointer rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] transition hover:bg-[#F5F6F8] hover:text-[#1B2D40]"
          >
            รีเซ็ตข้อมูลตัวอย่าง
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1D3B60]"
          >
            <span>+ เพิ่มรางวัลใหม่</span>
          </button>
        </div>
      </div>

      {/* Awards List */}
      <div className="space-y-3">
        {awards.length === 0 ? (
          <div className="bpk-card p-10 text-center">
            <p className="text-sm font-semibold text-[#1B2D40]">
              ยังไม่มีรายการรางวัล
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-3 cursor-pointer rounded-xl bg-[#142B49] px-4 py-2 text-xs font-semibold text-white"
            >
              + เพิ่มรางวัลแรก
            </button>
          </div>
        ) : (
          awards.map((award) => {
            const tierMeta = AWARD_TIER_META[award.awardTier];
            return (
              <div
                key={award.id}
                className="bpk-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-4">
                  {/* Thumbnail or Trophy Placeholder */}
                  {award.imageUrl ? (
                    <img
                      src={award.imageUrl}
                      alt={award.awardTitle}
                      className="h-16 w-24 shrink-0 rounded-xl border border-[#E2E8F0] object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl bg-[#142B49] text-[#C5A46D]">
                      <svg
                        className="h-6 w-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                        <path d="M4 22h16" />
                        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                      </svg>
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tierMeta.badgeClass}`}
                      >
                        {tierMeta.label}
                      </span>
                      <span className="rounded-md border border-[#D6294B]/25 bg-[#FCECEF] px-2 py-0.5 text-[11px] font-bold text-[#D6294B]">
                        {award.projectCode}
                      </span>
                      <span className="text-xs font-semibold text-[#64748B]">
                        ปี {award.year}
                      </span>
                    </div>

                    <h3 className="mt-1.5 truncate text-sm font-bold text-[#142B49] sm:text-base">
                      {award.awardTitle}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[#64748B]">
                      {award.projectTitle} · {award.departmentName}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(award.id)}
                    className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      award.isPublished
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "border-[#E2E8F0] bg-[#F5F6F8] text-[#64748B] hover:bg-slate-200/70"
                    }`}
                  >
                    {award.isPublished ? "เผยแพร่แล้ว" : "ซ่อนอยู่"}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(award)}
                    className="cursor-pointer rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#142B49] transition hover:bg-[#F5F6F8]"
                  >
                    แก้ไข
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(award.id)}
                    className="cursor-pointer rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-3 py-1.5 text-xs font-semibold text-[#C62845] transition hover:bg-[#C62845] hover:text-white"
                  >
                    ลบ
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101F40]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmit}
            className="bpk-card animate-pdca-enter max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-[#142B49]">
                {editingId ? "แก้ไขข้อมูลรางวัล" : "เพิ่มรางวัลใหม่"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#64748B] hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1B2D40]">
                  ชื่อรางวัลที่ได้รับ *
                </label>
                <input
                  type="text"
                  required
                  value={form.awardTitle}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, awardTitle: e.target.value }))
                  }
                  placeholder="เช่น รางวัลชนะเลิศ ประเภทนวัตกรรมบริการดีเด่น"
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#142B49] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1B2D40]">
                  ประเภทรางวัล
                </label>
                <select
                  value={form.awardTier}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      awardTier: e.target.value as AwardTier,
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#142B49] focus:outline-none"
                >
                  {(Object.keys(AWARD_TIER_META) as AwardTier[]).map((tier) => (
                    <option key={tier} value={tier}>
                      {AWARD_TIER_META[tier].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1B2D40]">
                  ปีที่ได้รับ *
                </label>
                <input
                  type="number"
                  required
                  value={form.year}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      year: Number(e.target.value) || new Date().getFullYear(),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#142B49] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1B2D40]">
                  ชื่อเวทีประกวด / งานประชุม *
                </label>
                <input
                  type="text"
                  required
                  value={form.eventName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, eventName: e.target.value }))
                  }
                  placeholder="เช่น BDMS Quality Forum 2026"
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#142B49] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1B2D40]">
                  ระดับเวที
                </label>
                <input
                  type="text"
                  value={form.levelLabel}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, levelLabel: e.target.value }))
                  }
                  placeholder="เช่น ระดับโรงพยาบาล / ระดับประเทศ"
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#142B49] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1B2D40]">
                  รหัสโครงการ *
                </label>
                <input
                  type="text"
                  required
                  value={form.projectCode}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, projectCode: e.target.value }))
                  }
                  placeholder="เช่น QC-2026-001"
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#142B49] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1B2D40]">
                  หน่วยงานเจ้าของผลงาน *
                </label>
                <input
                  type="text"
                  required
                  value={form.departmentName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, departmentName: e.target.value }))
                  }
                  placeholder="เช่น ฝ่ายเภสัชกรรม"
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#142B49] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1B2D40]">
                  ชื่อโครงการ *
                </label>
                <input
                  type="text"
                  required
                  value={form.projectTitle}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, projectTitle: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#142B49] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1B2D40]">
                  ผู้รับผิดชอบ / ทีมพัฒนาคุณภาพ
                </label>
                <input
                  type="text"
                  value={form.teamLead}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, teamLead: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#142B49] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1B2D40]">
                  สรุปผลงานและความสำเร็จ
                </label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, summary: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#142B49] focus:outline-none"
                />
              </div>

              {/* Optional Image Upload / URL */}
              <div className="sm:col-span-2 rounded-2xl border border-[#E2E8F0] bg-[#F5F6F8] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#142B49]">
                    รูปภาพรางวัล / เกียรติบัตร (ไม่บังคับ)
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer rounded-lg border border-[#142B49]/20 bg-white px-3 py-1 text-xs font-semibold text-[#142B49] hover:bg-[#EAF0F6]">
                      อัปโหลดรูปภาพ
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFile}
                        className="hidden"
                      />
                    </label>
                    {form.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, imageUrl: "" }))}
                        className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-[#C62845] hover:bg-[#FCECEF]"
                      >
                        ลบรูป
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, imageUrl: e.target.value }))
                  }
                  placeholder="หรือวาง URL รูปภาพ (เว้นว่างไว้ได้ ระบบจะแสดงไอคอนถ้วยรางวัลแทน)"
                  className="mt-2.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs focus:border-[#142B49] focus:outline-none"
                />

                {form.imageUrl && (
                  <img
                    src={form.imageUrl}
                    alt="Preview"
                    className="mt-3 h-36 w-full rounded-xl object-cover"
                  />
                )}
              </div>

              <div className="sm:col-span-2 flex items-center gap-2">
                <input
                  id="award-publish-toggle"
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isPublished: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#142B49]"
                />
                <label
                  htmlFor="award-publish-toggle"
                  className="text-xs font-semibold text-[#1B2D40]"
                >
                  เผยแพร่บนหน้า /awards ทันที
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="cursor-pointer rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#64748B] hover:bg-[#F5F6F8]"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-[#D6294B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#BE2040]"
              >
                บันทึกข้อมูลรางวัล
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
