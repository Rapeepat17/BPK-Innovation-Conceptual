import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../../hooks/useAuth";
import { fetchDepartments } from "../../../../services/masterService";
import {
  createAdminUser,
  fetchAdminUsers,
  updateAdminUser,
  updateAdminUserStatus,
} from "../../../../services/adminUserService";
import type { DepartmentSummary, UserRole } from "../../../../types/auth";
import type {
  AdminUserItem,
  CreateAdminUserPayload,
  UpdateAdminUserPayload,
} from "../../../../types/adminUser";
import UserFormModal from "./components/UserFormModal";
import UsersTable from "./components/UsersTable";

type RoleFilter = "ALL" | UserRole;
type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export default function UsersSettingsTab() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [userList, departmentList] = await Promise.all([
        fetchAdminUsers(),
        fetchDepartments(),
      ]);
      setUsers(userList);
      setDepartments(departmentList);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ไม่สามารถโหลดข้อมูลบัญชีผู้ใช้ได้");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const stats = useMemo(() => {
    let userCount = 0;
    let adminCount = 0;
    let workingTeamCount = 0;
    let activeCount = 0;

    for (const item of users) {
      if (item.role === "USER") userCount += 1;
      if (item.role === "ADMIN") adminCount += 1;
      if (item.role === "WORKING_TEAM") workingTeamCount += 1;
      if (item.isActive) activeCount += 1;
    }

    return {
      ALL: users.length,
      USER: userCount,
      ADMIN: adminCount,
      WORKING_TEAM: workingTeamCount,
      ACTIVE: activeCount,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((item) => {
      if (roleFilter !== "ALL" && item.role !== roleFilter) return false;
      if (statusFilter === "ACTIVE" && !item.isActive) return false;
      if (statusFilter === "INACTIVE" && item.isActive) return false;

      if (!q) return true;
      const haystack = [
        item.fullName,
        item.employeeId,
        item.email,
        item.phone ?? "",
        item.department?.departmentName ?? "",
        item.position ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [users, roleFilter, statusFilter, searchQuery]);

  function openCreateModal() {
    setModalMode("create");
    setEditingUser(null);
    setModalOpen(true);
  }

  function openEditModal(target: AdminUserItem) {
    setModalMode("edit");
    setEditingUser(target);
    setModalOpen(true);
  }

  async function handleCreateUser(payload: CreateAdminUserPayload) {
    const created = await createAdminUser(payload);
    setUsers((prev) => [created, ...prev]);
  }

  async function handleUpdateUser(userId: string, payload: UpdateAdminUserPayload) {
    const updated = await updateAdminUser(userId, payload);
    setUsers((prev) => prev.map((item) => (item.userId === userId ? updated : item)));
  }

  async function handleToggleStatus(target: AdminUserItem) {
    setBusyUserId(target.userId);
    setError(null);
    try {
      const updated = await updateAdminUserStatus(target.userId, !target.isActive);
      setUsers((prev) =>
        prev.map((item) => (item.userId === target.userId ? updated : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปเดตสถานะบัญชีไม่สำเร็จ");
    } finally {
      setBusyUserId(null);
    }
  }

  const statCards: {
    key: RoleFilter;
    title: string;
    value: number;
    accent: string;
  }[] = [
    {
      key: "ALL",
      title: "บัญชีทั้งหมด",
      value: stats.ALL,
      accent: "text-slate-900",
    },
    {
      key: "USER",
      title: "USER",
      value: stats.USER,
      accent: "text-sky-600",
    },
    {
      key: "WORKING_TEAM",
      title: "WORKING_TEAM",
      value: stats.WORKING_TEAM,
      accent: "text-amber-600",
    },
    {
      key: "ADMIN",
      title: "ADMIN",
      value: stats.ADMIN,
      accent: "text-violet-600",
    },
  ];

  const roleTabs: { key: RoleFilter; label: string }[] = [
    { key: "ALL", label: `ทั้งหมด (${stats.ALL})` },
    { key: "USER", label: `USER (${stats.USER})` },
    { key: "WORKING_TEAM", label: `WORKING_TEAM (${stats.WORKING_TEAM})` },
    { key: "ADMIN", label: `ADMIN (${stats.ADMIN})` },
  ];

  return (
    <div className="space-y-6">
      {/* Section Header + Primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">
          บัญชีผู้ใช้ทั้งหมด ({users.length} บัญชี)
        </h2>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-blue-700 active:scale-[0.99]"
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
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
            <line x1="20" y1="8" x2="20" y2="14" />
            <line x1="23" y1="11" x2="17" y2="11" />
          </svg>
          เพิ่มบัญชีผู้ใช้ใหม่
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const isSelected = roleFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setRoleFilter(card.key)}
              className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                isSelected
                  ? "border-slate-900 bg-white ring-2 ring-slate-900/10"
                  : "border-slate-200/80 bg-white hover:border-slate-300"
              }`}
            >
              <p className="text-xs font-semibold text-slate-500">{card.title}</p>
              <p className={`mt-1 text-2xl font-bold tracking-tight ${card.accent}`}>
                {card.value}
              </p>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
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

      {/* Table Card with Integrated Toolbar */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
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
              placeholder="ค้นหาชื่อ, รหัสพนักงาน, อีเมล, หน่วยงาน..."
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

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {roleTabs.map((tab) => {
                const active = roleFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRoleFilter(tab.key)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                      active
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:bg-white hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition hover:border-slate-300 focus:border-blue-500"
            >
              <option value="ALL">ทุกสถานะ</option>
              <option value="ACTIVE">ใช้งานปกติ</option>
              <option value="INACTIVE">ถูกระงับ</option>
            </select>
          </div>
        </div>

        <UsersTable
          users={filteredUsers}
          totalCount={users.length}
          currentUserId={currentUser?.userId}
          busyUserId={busyUserId}
          loading={loading}
          onEdit={openEditModal}
          onToggleStatus={(target) => void handleToggleStatus(target)}
        />
      </div>

      <UserFormModal
        isOpen={modalOpen}
        mode={modalMode}
        initialUser={editingUser}
        departments={departments}
        isSelf={Boolean(editingUser && editingUser.userId === currentUser?.userId)}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreateUser}
        onUpdate={handleUpdateUser}
      />
    </div>
  );
}
