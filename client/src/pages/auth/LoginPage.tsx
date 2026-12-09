import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import loginBg from "../../assets/login-bg.jpg";
import logoBpk from "../../assets/logo-bpk.jpg";
import logoDpk from "../../assets/logo-dpk.webp";
import { useAuth } from "../../hooks/useAuth";
import { fetchPasswordHint } from "../../services/authService";
import { getDashboardPathByRole } from "../../utils/roleRoutes";

export default function LoginPage() {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setHintMessage(null);
    setIsSubmitting(true);

    try {
      const loggedInUser = await login({ employeeId, password });
      navigate(getDashboardPathByRole(loggedInUser.role), { replace: true });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "เข้าสู่ระบบไม่สำเร็จ"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    setErrorMessage(null);
    setHintMessage(null);

    if (!employeeId.trim()) {
      setErrorMessage("กรุณากรอกรหัสพนักงานก่อน เพื่อดูคำใบ้รหัสผ่าน");
      return;
    }

    try {
      const result = await fetchPasswordHint(employeeId);
      if (result.passwordHint) {
        setHintMessage(`คำใบ้รหัสผ่าน: ${result.passwordHint}`);
      } else {
        setHintMessage(
          "ไม่พบคำใบ้รหัสผ่าน กรุณาติดต่อผู้ดูแลระบบ (Admin)"
        );
      }
    } catch {
      setErrorMessage("ไม่สามารถตรวจสอบคำใบ้รหัสผ่านได้");
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/60 px-4 py-10">
      <div className="pointer-events-none absolute -top-28 -left-28 h-80 w-80 rounded-full bg-[#0b1f3b]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-28 -bottom-28 h-80 w-80 rounded-full bg-red-500/10 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-[1000px] overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-900/12 md:grid-cols-12">
        {/* Left Navy Welcome Panel */}
        <section
          className="relative flex min-h-[240px] flex-col items-center justify-center bg-[#0b1f3b] bg-cover bg-center p-10 text-center text-white sm:p-12 md:col-span-5 md:min-h-[560px]"
          style={{ backgroundImage: `url(${loginBg})` }}
        >
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b1f3b]/70 via-[#0b1f3b]/60 to-[#061229]/85" />
          <div className="absolute inset-x-0 top-0 z-10 h-1 bg-red-600" />

          <Link
            to="/"
            className="absolute top-6 left-6 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-xs transition hover:bg-white/20 hover:text-white"
          >
            ← กลับหน้าแรก
          </Link>

          <div className="relative z-10 max-w-xs">
            <h2 className="text-4xl font-extrabold tracking-tight text-white">
              WELCOME!
            </h2>
            <div className="mx-auto my-4 h-0.5 w-12 rounded-full bg-red-500" />
            <p className="text-xs font-semibold tracking-[0.2em] text-slate-100 uppercase">
              BPK&amp;DPK Innovation
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              ระบบบริหารจัดการและประเมินผลงานนวัตกรรม
            </p>
          </div>
        </section>

        {/* Right White Minimal Form Panel */}
        <section className="flex flex-col justify-center bg-white px-8 py-12 sm:px-14 md:col-span-7">
          <div className="mx-auto w-full max-w-[360px]">
            {/* Brand Row */}
            <div className="flex items-center gap-3.5">
              <div className="flex shrink-0 items-center gap-2.5">
                <img
                  src={logoBpk}
                  alt="Bangkok Hospital Phuket"
                  className="h-14 w-auto object-contain"
                />
                <img
                  src={logoDpk}
                  alt="Dibuk Hospital"
                  className="-my-2 h-16 w-auto object-contain"
                />
              </div>
              <div className="h-10 w-px shrink-0 bg-slate-200" />
              <p className="text-xs font-bold leading-snug text-[#0b1f3b]">
                BPK&amp;DPK Innovation Conceptual
              </p>
            </div>

            {/* Greeting */}
            <div className="mt-7">
              <h1 className="text-3xl font-bold tracking-tight text-[#0b1f3b]">
                ยินดีต้อนรับ
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                เข้าสู่ระบบด้วยรหัสพนักงานเพื่อจัดการผลงานพัฒนาคุณภาพ
              </p>
            </div>

            {errorMessage && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {hintMessage && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-[#0b1f3b]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0b1f3b]" />
                <span>{hintMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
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
                </span>
                <input
                  id="employeeId"
                  type="text"
                  required
                  maxLength={10}
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="Employee ID"
                  aria-label="รหัสพนักงาน"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-11 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                />
              </div>

              <div>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    aria-label="Password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-11 pl-11 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-4 text-slate-400 transition hover:text-[#0b1f3b]"
                    aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                  >
                    {showPassword ? (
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

                <div className="mt-2.5 flex justify-end">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="cursor-pointer text-xs font-medium text-[#0b1f3b]/70 transition hover:text-red-600"
                  >
                    ลืมรหัสผ่าน?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#071c3a] to-[#12396b] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#071c3a]/25 transition hover:from-[#0b2750] hover:to-[#184885] focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-500">
              ยังไม่มีบัญชี?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#0b1f3b] underline-offset-4 transition hover:text-red-600 hover:underline"
              >
                สมัครสมาชิก
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
