import { useEffect, useState, type FormEvent } from "react";
import type { DepartmentSummary, UserRole } from "../../../../../types/auth";
import type {
  AdminUserItem,
  CreateAdminUserPayload,
  UpdateAdminUserPayload,
} from "../../../../../types/adminUser";

interface UserFormModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialUser: AdminUserItem | null;
  departments: DepartmentSummary[];
  isSelf: boolean;
  onClose: () => void;
  onCreate: (payload: CreateAdminUserPayload) => Promise<void>;
  onUpdate: (userId: string, payload: UpdateAdminUserPayload) => Promise<void>;
}

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "USER", label: "USER — ผู้ใช้งานทั่วไป" },
  { value: "WORKING_TEAM", label: "WORKING_TEAM — คณะทำงาน" },
  { value: "ADMIN", label: "ADMIN — ผู้ดูแลระบบ" },
];

export default function UserFormModal({
  isOpen,
  mode,
  initialUser,
  departments,
  isSelf,
  onClose,
  onCreate,
  onUpdate,
}: UserFormModalProps) {
  const [employeeId, setEmployeeId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("USER");
  const [departmentId, setDepartmentId] = useState<number>(0);
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setError(null);
    if (mode === "edit" && initialUser) {
      setEmployeeId(initialUser.employeeId);
      setFullName(initialUser.fullName);
      setEmail(initialUser.email);
      setPassword("");
      setRole(initialUser.role);
      setDepartmentId(initialUser.departmentId);
      setPhone(initialUser.phone ?? "");
      setPosition(initialUser.position ?? "");
      setSpecialty(initialUser.specialty ?? "");
    } else {
      setEmployeeId("");
      setFullName("");
      setEmail("");
      setPassword("");
      setRole("USER");
      setDepartmentId(departments[0]?.departmentId ?? 0);
      setPhone("");
      setPosition("");
      setSpecialty("");
    }
  }, [isOpen, mode, initialUser, departments]);

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!departmentId) {
      setError("กรุณาเลือกหน่วยงาน");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "create") {
        await onCreate({
          employeeId: employeeId.trim(),
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          departmentId,
          phone: phone.trim() || undefined,
          position: position.trim() || undefined,
          specialty: specialty.trim() || undefined,
          role,
        });
      } else if (initialUser) {
        await onUpdate(initialUser.userId, {
          fullName: fullName.trim(),
          email: email.trim(),
          departmentId,
          phone: phone.trim() || undefined,
          position: position.trim() || undefined,
          specialty: specialty.trim() || undefined,
          role,
          ...(password.trim() ? { password } : {}),
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                {mode === "create" ? (
                  <>
                    <line x1="19" y1="8" x2="19" y2="14" />
                    <line x1="22" y1="11" x2="16" y2="11" />
                  </>
                ) : (
                  <path d="M17 11l2 2 4-4" />
                )}
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {mode === "create" ? "เพิ่มบัญชีผู้ใช้ใหม่" : "แก้ไขข้อมูลบัญชีผู้ใช้"}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === "create"
                  ? "กำหนดข้อมูลพื้นฐาน บทบาท และหน่วยงานของผู้ใช้งาน"
                  : `กำลังแก้ไขบัญชีของ ${initialUser?.fullName ?? ""} (${initialUser?.employeeId ?? "-"})`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl p-2 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-700"
            aria-label="ปิดหน้าต่าง"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[80vh] space-y-5 overflow-y-auto px-6 py-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Section 1: Account & Role */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold tracking-wide text-slate-400 uppercase">
              ข้อมูลบัญชีและสิทธิ์การใช้งาน
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  รหัสพนักงาน <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  disabled={mode === "edit"}
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="เช่น 100001"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  บทบาท (Role) <span className="text-rose-500">*</span>
                </label>
                <select
                  value={role}
                  disabled={isSelf}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {mode === "create" ? (
                  <>
                    รหัสผ่าน <span className="text-rose-500">*</span>
                  </>
                ) : (
                  "รหัสผ่านใหม่ (เว้นว่างหากไม่ต้องการเปลี่ยน)"
                )}
              </label>
              <input
                type="password"
                required={mode === "create"}
                minLength={mode === "create" ? 6 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === "create"
                    ? "อย่างน้อย 6 ตัวอักษร"
                    : "กรอกเฉพาะเมื่อต้องการรีเซ็ตรหัสผ่าน"
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: Personal & Department */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold tracking-wide text-slate-400 uppercase">
              ข้อมูลบุคลากรและการติดต่อ
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  ชื่อ-นามสกุล <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="เช่น นพ.ธนกฤต วงศ์พัฒนา"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  หน่วยงาน <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={departmentId}
                  onChange={(e) => setDepartmentId(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
                >
                  <option value={0} disabled>
                    เลือกหน่วยงาน
                  </option>
                  {departments.map((dept) => (
                    <option key={dept.departmentId} value={dept.departmentId}>
                      {dept.departmentName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  อีเมล <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@hospital.go.th"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  เบอร์โทรศัพท์
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="081-111-2233"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  ตำแหน่ง
                </label>
                <input
                  type="text"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="เช่น แพทย์, พยาบาลวิชาชีพ"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  ความเชี่ยวชาญ
                </label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="เช่น อายุรกรรม"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-100"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting
                ? "กำลังบันทึก..."
                : mode === "create"
                ? "สร้างบัญชีผู้ใช้"
                : "บันทึกการเปลี่ยนแปลง"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
