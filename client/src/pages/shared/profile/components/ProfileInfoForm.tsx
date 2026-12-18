import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../../../../hooks/useAuth";
import { updateProfile } from "../../../../services/authService";
import { fetchDepartments } from "../../../../services/masterService";
import type { AuthUser, DepartmentSummary } from "../../../../types/auth";
import DepartmentSearchSelect from "../../../../components/common/DepartmentSearchSelect";
import { ROLE_PROFILE_META } from "./profileConfig";

interface ProfileInfoFormProps {
  user: AuthUser;
}

function formatPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export default function ProfileInfoForm({ user }: ProfileInfoFormProps) {
  const { updateUser } = useAuth();
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);

  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [position, setPosition] = useState(user.position ?? "");
  const [specialty, setSpecialty] = useState(user.specialty ?? "");
  const [departmentId, setDepartmentId] = useState<number>(user.departmentId);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setFullName(user.fullName);
    setEmail(user.email);
    setPhone(user.phone ?? "");
    setPosition(user.position ?? "");
    setSpecialty(user.specialty ?? "");
    setDepartmentId(user.departmentId);
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    fetchDepartments()
      .then((list) => {
        if (!cancelled) {
          setDepartments(list);
        }
      })
      .catch(() => {
        // Keep current user department option if fetch fails
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!successMessage) return;
    const timer = window.setTimeout(() => {
      setSuccessMessage(null);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!fullName.trim()) {
      setErrorMessage("กรุณาระบุชื่อ-นามสกุล");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("กรุณาระบุอีเมลให้ถูกต้อง");
      return;
    }

    if (phone.trim() && phone.replace(/\D/g, "").length !== 10) {
      setErrorMessage("กรุณากรอกเบอร์โทรศัพท์ให้ครบ 10 หลัก");
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await updateProfile({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        position: position.trim() || undefined,
        specialty: specialty.trim() || undefined,
        departmentId,
      });
      updateUser(updated);
      setSuccessMessage("บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลได้"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            ข้อมูลส่วนตัวและการทำงาน
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            อัปเดตข้อมูลติดต่อ ตำแหน่ง และหน่วยงานของคุณในระบบ
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          แก้ไขได้เฉพาะข้อมูลส่วนตัว
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {errorMessage && (
          <div className="rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-4 py-3 text-sm font-medium text-[#C62845]">
            {errorMessage}
          </div>
        )}
        {successMessage && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {successMessage}
          </div>
        )}

        {/* Read-only System Identity */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-500">
              Username
            </label>
            <input
              type="text"
              value={user.username}
              disabled
              className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500">
              บทบาทในระบบ (Role)
            </label>
            <input
              type="text"
              value={ROLE_PROFILE_META[user.role].label}
              disabled
              className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-500"
            />
          </div>
        </div>

        {/* Editable Fields */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-fullname"
              className="block text-xs font-semibold text-slate-700"
            >
              ชื่อ-นามสกุล <span className="text-red-500">*</span>
            </label>
            <input
              id="profile-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="ระบุชื่อ-นามสกุล"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-xs font-semibold text-slate-700"
            >
              อีเมลระบบ <span className="text-red-500">*</span>
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ระบุอีเมล"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="profile-department"
              className="block text-xs font-semibold text-slate-700"
            >
              หน่วยงาน / ฝ่าย
            </label>
            <div className="mt-1.5">
              <DepartmentSearchSelect
                id="profile-department"
                departments={departments}
                value={departmentId ? String(departmentId) : ""}
                onChange={(nextId) => setDepartmentId(nextId ? Number(nextId) : 0)}
                fallbackLabel={user.department.departmentName}
                placeholder="พิมพ์ชื่อหน่วยงาน..."
                inputClassName="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-3.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="block text-xs font-semibold text-slate-700"
            >
              เบอร์โทรศัพท์ติดต่อ
            </label>
            <input
              id="profile-phone"
              type="tel"
              inputMode="numeric"
              maxLength={12}
              value={phone}
              onChange={(e) => setPhone(formatPhoneNumber(e.target.value))}
              placeholder="เช่น 08x-xxx-xxxx"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="profile-position"
              className="block text-xs font-semibold text-slate-700"
            >
              ตำแหน่งงาน
            </label>
            <input
              id="profile-position"
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="เช่น พยาบาลวิชาชีพ, เภสัชกร"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="profile-specialty"
              className="block text-xs font-semibold text-slate-700"
            >
              ความเชี่ยวชาญ / ด้านที่รับผิดชอบ
            </label>
            <input
              id="profile-specialty"
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder="เช่น CQI, Digital Health, Patient Safety"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded-xl bg-[#142B49] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D3B60] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "กำลังบันทึก..." : "บันทึกข้อมูลโปรไฟล์"}
          </button>
        </div>
      </form>
    </section>
  );
}
