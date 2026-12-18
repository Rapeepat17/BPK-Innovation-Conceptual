import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../../../../hooks/useAuth";
import { changePassword, updateUsername } from "../../../../services/authService";

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  autoComplete?: string;
  show: boolean;
  onChange: (value: string) => void;
  onToggleShow: () => void;
}

function PasswordInput({
  id,
  label,
  value,
  placeholder,
  autoComplete,
  show,
  onChange,
  onToggleShow,
}: PasswordInputProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-11 pl-3.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        <button
          type="button"
          onClick={onToggleShow}
          className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3.5 text-slate-400 transition hover:text-slate-700"
          aria-label={show ? `ซ่อน${label}` : `แสดง${label}`}
        >
          {show ? (
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          ) : (
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

export default function ProfileSecurityCard() {
  const { user, updateUser } = useAuth();

  const [username, setUsername] = useState(user?.username ?? "");
  const [isUsernameUnlocked, setIsUsernameUnlocked] = useState(false);
  const [usernameSubmitting, setUsernameSubmitting] = useState(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [usernameSuccess, setUsernameSuccess] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordHint, setPasswordHint] = useState(user?.passwordHint ?? "");

  useEffect(() => {
    setUsername(user?.username ?? "");
  }, [user?.username]);

  useEffect(() => {
    setPasswordHint(user?.passwordHint ?? "");
  }, [user?.passwordHint]);

  useEffect(() => {
    if (!usernameSuccess) return;
    const timer = window.setTimeout(() => setUsernameSuccess(null), 3000);
    return () => window.clearTimeout(timer);
  }, [usernameSuccess]);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleUsernameSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setUsernameError(null);
    setUsernameSuccess(null);

    const trimmed = username.trim();
    if (trimmed.length < 3 || trimmed.length > 50) {
      setUsernameError("Username ต้องมีความยาว 3–50 ตัวอักษร");
      return;
    }

    if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) {
      setUsernameError("Username ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข และ . _ -");
      return;
    }

    setUsernameSubmitting(true);
    try {
      const updated = await updateUsername(trimmed);
      updateUser(updated);
      setUsernameSuccess("อัปเดต Username เรียบร้อยแล้ว");
    } catch (err) {
      setUsernameError(
        err instanceof Error ? err.message : "ไม่สามารถอัปเดต Username ได้"
      );
    } finally {
      setUsernameSubmitting(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMessage("กรุณากรอกข้อมูลรหัสผ่านให้ครบทุกช่อง");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    setShowConfirmModal(true);
  };

  const handleConfirmChangePassword = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    const trimmedHint = passwordHint.trim();
    try {
      await changePassword({
        currentPassword,
        newPassword,
        passwordHint: trimmedHint,
      });
      if (user) {
        updateUser({
          ...user,
          passwordHint: trimmedHint || null,
        });
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowConfirmModal(false);
      setSuccessMessage("เปลี่ยนรหัสผ่านเรียบร้อยแล้ว");
    } catch (err) {
      setShowConfirmModal(false);
      setErrorMessage(
        err instanceof Error ? err.message : "ไม่สามารถเปลี่ยนรหัสผ่านได้"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-lg font-bold text-slate-900">
          ความปลอดภัยและรหัสผ่าน
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          เปลี่ยน Username, รหัสผ่าน และคำใบ้รหัสผ่านเพื่อความปลอดภัยของบัญชี
        </p>
      </div>

      {/* Username Form */}
      <form
        onSubmit={handleUsernameSubmit}
        autoComplete="off"
        className="mt-5 space-y-3 border-b border-slate-100 pb-6"
      >
        {usernameError && (
          <div className="rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-4 py-2.5 text-sm font-medium text-[#C62845]">
            {usernameError}
          </div>
        )}
        {usernameSuccess && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
            {usernameSuccess}
          </div>
        )}

        <div>
          <label
            htmlFor="profile-username"
            className="block text-xs font-semibold text-slate-700"
          >
            Username
          </label>
          <div className="mt-1.5 flex flex-wrap gap-3">
            <input
              id="profile-username"
              name="profile-handle"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onFocus={() => setIsUsernameUnlocked(true)}
              readOnly={!isUsernameUnlocked}
              autoComplete="off"
              data-lpignore="true"
              data-form-type="other"
              maxLength={50}
              placeholder="กรอก Username ที่ต้องการ"
              className="min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              type="submit"
              disabled={
                usernameSubmitting ||
                !username.trim() ||
                username.trim() === (user?.username ?? "")
              }
              className="shrink-0 cursor-pointer rounded-xl bg-[#142B49] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D3B60] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {usernameSubmitting ? "กำลังบันทึก..." : "บันทึก"}
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            ใช้ภาษาอังกฤษ ตัวเลข และ . _ - (3–50 ตัวอักษร)
          </p>
        </div>
      </form>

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

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <PasswordInput
              id="current-password"
              label="รหัสผ่านเดิม"
              value={currentPassword}
              placeholder="กรอกรหัสผ่านปัจจุบัน"
              autoComplete="current-password"
              show={showCurrent}
              onChange={setCurrentPassword}
              onToggleShow={() => setShowCurrent((prev) => !prev)}
            />
          </div>

          <PasswordInput
            id="new-password"
            label="รหัสผ่านใหม่"
            value={newPassword}
            placeholder="อย่างน้อย 6 ตัวอักษร"
            autoComplete="new-password"
            show={showNew}
            onChange={setNewPassword}
            onToggleShow={() => setShowNew((prev) => !prev)}
          />

          <PasswordInput
            id="confirm-password"
            label="ยืนยันรหัสผ่านใหม่"
            value={confirmPassword}
            placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
            autoComplete="new-password"
            show={showConfirm}
            onChange={setConfirmPassword}
            onToggleShow={() => setShowConfirm((prev) => !prev)}
          />

          <div className="sm:col-span-2">
            <label
              htmlFor="password-hint"
              className="block text-xs font-semibold text-slate-700"
            >
              คำใบ้รหัสผ่าน (ไม่บังคับ)
            </label>
            <input
              id="password-hint"
              type="text"
              value={passwordHint}
              onChange={(e) => setPasswordHint(e.target.value)}
              placeholder="เช่น ชื่อเล่นหรือคำช่วยจำ"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-400">
            แนะนำให้ใช้รหัสผ่านอย่างน้อย 6 ตัวอักษร และไม่ซ้ำกับรหัสผ่านเดิม
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded-xl bg-[#142B49] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D3B60] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "กำลังอัปเดต..." : "อัปเดตรหัสผ่าน"}
          </button>
        </div>
      </form>

      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-password-modal-title"
        >
          <div className="relative w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl">
            <button
              type="button"
              onClick={() => setShowConfirmModal(false)}
              disabled={isSubmitting}
              aria-label="ปิดหน้าต่าง"
              className="absolute top-4 right-4 cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>

            <h3
              id="confirm-password-modal-title"
              className="mt-4 text-base font-bold text-slate-900"
            >
              ยืนยันการเปลี่ยนรหัสผ่าน
            </h3>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              ระบบจะบันทึกรหัสผ่านใหม่สำหรับบัญชีของคุณทันที
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isSubmitting}
                className="cursor-pointer rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-4 py-2.5 text-sm font-semibold text-[#C62845] transition hover:bg-rose-100 disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmChangePassword}
                disabled={isSubmitting}
                className="cursor-pointer rounded-xl bg-[#142B49] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#1D3B60] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "กำลังบันทึก..." : "ยืนยัน"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
