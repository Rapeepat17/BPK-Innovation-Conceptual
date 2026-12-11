import { useState, type FormEvent } from "react";
import { changePassword } from "../../../../services/authService";

export default function ProfileSecurityCard() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordHint, setPasswordHint] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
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

    setIsSubmitting(true);
    try {
      await changePassword({
        currentPassword,
        newPassword,
        ...(passwordHint.trim() ? { passwordHint: passwordHint.trim() } : {}),
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordHint("");
      setSuccessMessage("เปลี่ยนรหัสผ่านเรียบร้อยแล้ว");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "ไม่สามารถเปลี่ยนรหัสผ่านได้"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputType = showPasswords ? "text" : "password";

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            ความปลอดภัยและรหัสผ่าน
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            เปลี่ยนรหัสผ่านและคำใบ้รหัสผ่านเพื่อความปลอดภัยของบัญชี
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPasswords((prev) => !prev)}
          className="cursor-pointer rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          {showPasswords ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
        </button>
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
          <div>
            <label
              htmlFor="current-password"
              className="block text-xs font-semibold text-slate-700"
            >
              รหัสผ่านเดิม
            </label>
            <input
              id="current-password"
              type={inputType}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="กรอกรหัสผ่านปัจจุบัน"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="password-hint"
              className="block text-xs font-semibold text-slate-700"
            >
              คำใบ้รหัสผ่านใหม่ (ไม่บังคับ)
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

          <div>
            <label
              htmlFor="new-password"
              className="block text-xs font-semibold text-slate-700"
            >
              รหัสผ่านใหม่
            </label>
            <input
              id="new-password"
              type={inputType}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="อย่างน้อย 6 ตัวอักษร"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-xs font-semibold text-slate-700"
            >
              ยืนยันรหัสผ่านใหม่
            </label>
            <input
              id="confirm-password"
              type={inputType}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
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
    </section>
  );
}
