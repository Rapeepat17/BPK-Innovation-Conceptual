import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../../../../hooks/useAuth";
import { changePassword } from "../../../../services/authService";

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  show: boolean;
  onChange: (value: string) => void;
  onToggleShow: () => void;
}

function PasswordInput({
  id,
  label,
  value,
  placeholder,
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

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordHint, setPasswordHint] = useState(user?.passwordHint ?? "");

  useEffect(() => {
    setPasswordHint(user?.passwordHint ?? "");
  }, [user?.passwordHint]);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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
          เปลี่ยนรหัสผ่านและคำใบ้รหัสผ่านเพื่อความปลอดภัยของบัญชี
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {errorMessage && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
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
            show={showNew}
            onChange={setNewPassword}
            onToggleShow={() => setShowNew((prev) => !prev)}
          />

          <PasswordInput
            id="confirm-password"
            label="ยืนยันรหัสผ่านใหม่"
            value={confirmPassword}
            placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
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
            className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "กำลังอัปเดต..." : "อัปเดตรหัสผ่าน"}
          </button>
        </div>
      </form>

      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-password-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <svg
                  className="h-5 w-5"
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
              </span>

              <div>
                <h3
                  id="confirm-password-modal-title"
                  className="text-base font-bold text-slate-900"
                >
                  ยืนยันการเปลี่ยนรหัสผ่าน
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  เมื่อยืนยันแล้ว ระบบจะบันทึกรหัสผ่านใหม่สำหรับบัญชีของคุณทันที
                  โปรดตรวจสอบให้แน่ใจว่าคุณจำรหัสผ่านใหม่ได้
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isSubmitting}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmChangePassword}
                disabled={isSubmitting}
                className="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "กำลังอัปเดต..." : "ยืนยันเปลี่ยนรหัสผ่าน"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
