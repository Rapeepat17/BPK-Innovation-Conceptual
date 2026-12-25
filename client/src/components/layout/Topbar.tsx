import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import logoBpk from "../../assets/logo-bpk.jpg";
import logoDpk from "../../assets/logo-dpk.webp";
import { useAuth } from "../../hooks/useAuth";
import {
  fetchMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../services/notificationService";
import type { UserNotificationItem } from "../../types/notification";

interface TopbarProps {
  onToggleSidebar: () => void;
}

export default function Topbar({ onToggleSidebar }: TopbarProps) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [lang, setLang] = useState<"TH" | "EN">("TH");

  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<UserNotificationItem[]>([]);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetchMyNotifications(15);
      setUnreadCount(res.unreadCount);
      setItems(res.items);
    } catch {
      // ไม่รบกวนหน้าจอหลักหากดึงแจ้งเตือนไม่สำเร็จชั่วคราว
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void loadNotifications();
    const timer = window.setInterval(() => {
      void loadNotifications();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [loadNotifications]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  async function handleSelectNotification(item: UserNotificationItem) {
    setIsOpen(false);
    if (!item.isRead) {
      try {
        await markNotificationRead(item.notificationId);
        setItems((prev) =>
          prev.map((n) =>
            n.notificationId === item.notificationId
              ? { ...n, isRead: true }
              : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch {
        // ignore
      }
    }
    if (item.targetPath) {
      navigate(item.targetPath);
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  }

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
              BPK&amp;DBK Innovation Conceptual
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

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => {
              const next = !isOpen;
              setIsOpen(next);
              if (next) void loadNotifications();
            }}
            className="relative inline-flex cursor-pointer items-center justify-center rounded-full p-2 text-[#142B49] transition hover:bg-[#EAF0F6]"
            aria-label="การแจ้งเตือน"
          >
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C62845] px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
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

          {isOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#142B49]">
                    การแจ้งเตือน
                  </span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[#FCECEF] px-2 py-0.5 text-[11px] font-bold text-[#C62845]">
                      ใหม่ {unreadCount}
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleMarkAllRead()}
                    className="cursor-pointer text-xs font-semibold text-[#142B49] hover:text-[#C62845]"
                  >
                    อ่านทั้งหมด
                  </button>
                )}
              </div>

              <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
                {items.length === 0 ? (
                  <div className="px-4 py-10 text-center text-xs text-slate-500">
                    ยังไม่มีรายการแจ้งเตือน
                  </div>
                ) : (
                  items.map((item) => (
                    <button
                      key={item.notificationId}
                      type="button"
                      onClick={() => void handleSelectNotification(item)}
                      className={`flex w-full cursor-pointer flex-col gap-1 px-4 py-3 text-left transition hover:bg-slate-50 ${
                        item.isRead ? "bg-white" : "bg-[#EAF0F6]/45"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="line-clamp-1 text-xs font-bold text-[#142B49]">
                          {item.subject}
                        </span>
                        {!item.isRead && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#C62845]" />
                        )}
                      </div>
                      <p className="line-clamp-2 text-xs text-slate-600">
                        {item.message}
                      </p>
                      <span className="text-[11px] text-slate-400">
                        {new Date(item.createdAt).toLocaleString("th-TH", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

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
