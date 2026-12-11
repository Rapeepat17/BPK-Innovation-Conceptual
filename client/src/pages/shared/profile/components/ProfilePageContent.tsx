import { useState } from "react";
import { useAuth } from "../../../../hooks/useAuth";
import ProfileHeaderCard from "./ProfileHeaderCard";
import ProfileInfoForm from "./ProfileInfoForm";
import ProfileSecurityCard from "./ProfileSecurityCard";

type ProfileTab = "info" | "security";

export default function ProfilePageContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ProfileTab>("info");

  if (!user) {
    return null;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <ProfileHeaderCard user={user} />

      {/* Section Tabs */}
      <div className="inline-flex rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab("info")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "info"
              ? "bg-gradient-to-r from-[#071c3a] to-[#12396b] text-white shadow-md shadow-[#071c3a]/25"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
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
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span>ข้อมูลส่วนตัวและการทำงาน</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("security")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "security"
              ? "bg-gradient-to-r from-[#071c3a] to-[#12396b] text-white shadow-md shadow-[#071c3a]/25"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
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
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>ความปลอดภัยและรหัสผ่าน</span>
        </button>
      </div>

      {activeTab === "info" ? (
        <ProfileInfoForm user={user} />
      ) : (
        <ProfileSecurityCard />
      )}
    </div>
  );
}
