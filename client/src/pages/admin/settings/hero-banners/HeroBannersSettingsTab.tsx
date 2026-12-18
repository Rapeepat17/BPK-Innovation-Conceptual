import { useCallback, useEffect, useState } from "react";
import {
  createAdminHeroBanner,
  deleteAdminHeroBanner,
  fetchAdminHeroBanners,
  updateAdminHeroBanner,
} from "../../../../services/adminHeroBannerService";
import type {
  AdminHeroBannerItem,
  CreateHeroBannerPayload,
  UpdateHeroBannerPayload,
} from "../../../../types/adminHeroBanner";
import HeroBannerCard from "./components/HeroBannerCard";
import HeroBannerFormModal from "./components/HeroBannerFormModal";

export default function HeroBannersSettingsTab() {
  const [banners, setBanners] = useState<AdminHeroBannerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyBannerId, setBusyBannerId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingBanner, setEditingBanner] = useState<AdminHeroBannerItem | null>(null);

  const loadBanners = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAdminHeroBanners();
      setBanners(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ไม่สามารถโหลดรูปภาพหน้าแรกได้");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBanners();
  }, [loadBanners]);

  function openCreateModal() {
    setModalMode("create");
    setEditingBanner(null);
    setModalOpen(true);
  }

  function openEditModal(target: AdminHeroBannerItem) {
    setModalMode("edit");
    setEditingBanner(target);
    setModalOpen(true);
  }

  async function handleCreateBanner(payload: CreateHeroBannerPayload) {
    const created = await createAdminHeroBanner(payload);
    setBanners((prev) =>
      [...prev, created].sort((a, b) => a.sortOrder - b.sortOrder)
    );
  }

  async function handleUpdateBanner(
    bannerId: string,
    payload: UpdateHeroBannerPayload
  ) {
    const updated = await updateAdminHeroBanner(bannerId, payload);
    setBanners((prev) =>
      prev
        .map((item) => (item.bannerId === bannerId ? updated : item))
        .sort((a, b) => a.sortOrder - b.sortOrder)
    );
  }

  async function handleToggleActive(target: AdminHeroBannerItem) {
    setBusyBannerId(target.bannerId);
    setError(null);
    try {
      const updated = await updateAdminHeroBanner(target.bannerId, {
        isActive: !target.isActive,
      });
      setBanners((prev) =>
        prev.map((item) => (item.bannerId === target.bannerId ? updated : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปเดตสถานะไม่สำเร็จ");
    } finally {
      setBusyBannerId(null);
    }
  }

  async function handleDeleteBanner(target: AdminHeroBannerItem) {
    setBusyBannerId(target.bannerId);
    setError(null);
    try {
      await deleteAdminHeroBanner(target.bannerId);
      setBanners((prev) => prev.filter((item) => item.bannerId !== target.bannerId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "ลบรูปภาพไม่สำเร็จ");
    } finally {
      setBusyBannerId(null);
    }
  }

  async function handleMove(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= banners.length) return;

    const current = banners[index];
    const swapTarget = banners[targetIndex];
    const currentOrder = current.sortOrder;
    const swapOrder =
      swapTarget.sortOrder === currentOrder
        ? direction === "up"
          ? Math.max(0, currentOrder - 1)
          : currentOrder + 1
        : swapTarget.sortOrder;

    setBusyBannerId(current.bannerId);
    setError(null);
    try {
      const [updatedCurrent, updatedSwap] = await Promise.all([
        updateAdminHeroBanner(current.bannerId, { sortOrder: swapOrder }),
        updateAdminHeroBanner(swapTarget.bannerId, { sortOrder: currentOrder }),
      ]);

      setBanners((prev) =>
        prev
          .map((item) => {
            if (item.bannerId === updatedCurrent.bannerId) return updatedCurrent;
            if (item.bannerId === updatedSwap.bannerId) return updatedSwap;
            return item;
          })
          .sort((a, b) => a.sortOrder - b.sortOrder)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "จัดลำดับรูปภาพไม่สำเร็จ");
    } finally {
      setBusyBannerId(null);
    }
  }

  const nextSortOrder =
    banners.length > 0 ? Math.max(...banners.map((b) => b.sortOrder)) + 1 : 1;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">
          รูปภาพหน้าแรก ({banners.length})
        </h2>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-[#142B49] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-[#1D3B60]"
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
          เพิ่มรูปภาพหน้าแรก
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-[#C62845]/25 bg-[#FCECEF] px-4 py-3 text-sm font-medium text-[#C62845]">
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

      {loading ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white px-6 py-16 text-center text-sm text-slate-400">
          กำลังโหลดรูปภาพหน้าแรก...
        </div>
      ) : banners.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <p className="text-sm font-semibold text-slate-700">
            ยังไม่มีรูปภาพที่กำหนดเองในระบบ
          </p>
          <p className="mt-1 text-xs text-slate-400">
            ตอนนี้หน้าแรกกำลังแสดงรูปภาพเริ่มต้นของระบบ กด &ldquo;เพิ่มรูปภาพหน้าแรก&rdquo; เพื่อปรับแต่งสไลด์
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {banners.map((banner, index) => (
            <HeroBannerCard
              key={banner.bannerId}
              banner={banner}
              index={index}
              totalCount={banners.length}
              isBusy={busyBannerId === banner.bannerId}
              onEdit={openEditModal}
              onDelete={(item) => void handleDeleteBanner(item)}
              onToggleActive={(item) => void handleToggleActive(item)}
              onMove={(idx, dir) => void handleMove(idx, dir)}
            />
          ))}
        </div>
      )}

      <HeroBannerFormModal
        isOpen={modalOpen}
        mode={modalMode}
        initialBanner={editingBanner}
        nextSortOrder={nextSortOrder}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreateBanner}
        onUpdate={handleUpdateBanner}
      />
    </div>
  );
}
