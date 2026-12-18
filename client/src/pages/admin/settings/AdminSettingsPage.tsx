import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import UsersSettingsTab from "./users/UsersSettingsTab";
import DepartmentsSettingsTab from "./departments/DepartmentsSettingsTab";
import ProjectTypesSettingsTab from "./project-types/ProjectTypesSettingsTab";
import CriteriaSettingsTab from "./criteria/CriteriaSettingsTab";
import AwardsSettingsTab from "./awards/AwardsSettingsTab";
import HeroBannersSettingsTab from "./hero-banners/HeroBannersSettingsTab";

type SettingsTabKey =
  | "users"
  | "departments"
  | "projectTypes"
  | "criteria"
  | "awards"
  | "banners"
  | "notifications";

const SETTINGS_TABS: { key: SettingsTabKey; label: string; icon: ReactNode }[] = [
  {
    key: "users",
    label: "ผู้ใช้งาน",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    key: "departments",
    label: "แผนก",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <path d="M9 22v-4h6v4" />
        <path d="M8 6h.01" />
        <path d="M16 6h.01" />
        <path d="M12 6h.01" />
        <path d="M12 10h.01" />
        <path d="M12 14h.01" />
        <path d="M16 10h.01" />
        <path d="M16 14h.01" />
        <path d="M8 10h.01" />
        <path d="M8 14h.01" />
      </svg>
    ),
  },
  {
    key: "projectTypes",
    label: "ประเภทโครงการ",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
      </svg>
    ),
  },
  {
    key: "criteria",
    label: "เกณฑ์ประเมิน",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="8" y="2" width="8" height="4" rx="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="M12 11h4" />
        <path d="M12 16h4" />
        <path d="M8 11h.01" />
        <path d="M8 16h.01" />
      </svg>
    ),
  },
  {
    key: "awards",
    label: "รางวัล",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    ),
  },
  {
    key: "banners",
    label: "รูปภาพหน้าแรก",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      </svg>
    ),
  },
  {
    key: "notifications",
    label: "การแจ้งเตือน",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
    ),
  },
];

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTabKey>("users");
  const activeTabInfo = SETTINGS_TABS.find((t) => t.key === activeTab);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Page Header */}
      <div className="space-y-3">
        <nav className="flex items-center gap-2 text-sm text-slate-400">
          <Link to="/admin/home" className="transition hover:text-slate-600">
            หน้าหลัก
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-700">ตั้งค่าระบบ</span>
        </nav>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          ตั้งค่าระบบ
        </h1>
      </div>

      {/* Settings Category Tabs */}
      <div className="flex flex-wrap items-center gap-2.5">
        {SETTINGS_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                isActive
                  ? "bg-[#142B49] text-white shadow-xs"
                  : "border border-[#E2E8F0] bg-white text-[#1B2D40] hover:border-slate-300 hover:bg-[#F5F6F8]"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "users" ? (
        <UsersSettingsTab />
      ) : activeTab === "departments" ? (
        <DepartmentsSettingsTab />
      ) : activeTab === "projectTypes" ? (
        <ProjectTypesSettingsTab />
      ) : activeTab === "criteria" ? (
        <CriteriaSettingsTab />
      ) : activeTab === "awards" ? (
        <AwardsSettingsTab />
      ) : activeTab === "banners" ? (
        <HeroBannersSettingsTab />
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            {activeTabInfo?.icon}
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">
            การตั้งค่า “{activeTabInfo?.label}”
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            ส่วนนี้อยู่ระหว่างเตรียมการพัฒนา จะเปิดให้ใช้งานในขั้นตอนถัดไป
          </p>
        </div>
      )}
    </div>
  );
}
