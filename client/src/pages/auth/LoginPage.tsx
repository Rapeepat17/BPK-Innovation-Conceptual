import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import logoBpk from "../../assets/logo-bpk.jpg";
import logoDpk from "../../assets/logo-dpk.webp";
import AuthWelcomePanel from "./components/AuthWelcomePanel";
import { useAuth } from "../../hooks/useAuth";
import { fetchPasswordHint } from "../../services/authService";
import { resolvePostLoginRedirectPath } from "../../utils/roleRoutes";

export default function LoginPage() {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as {
    registeredMessage?: string;
    employeeId?: string;
  } | null;

  const [employeeId, setEmployeeId] = useState(locationState?.employeeId ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    locationState?.registeredMessage ?? null
  );
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectParam = new URLSearchParams(location.search).get("redirect");

  if (isAuthenticated && user) {
    return (
      <Navigate
        to={resolvePostLoginRedirectPath(redirectParam, user.role)}
        replace
      />
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setHintMessage(null);
    setIsSubmitting(true);

    try {
      const loggedInUser = await login({ employeeId, password });
      navigate(
        resolvePostLoginRedirectPath(redirectParam, loggedInUser.role),
        { replace: true }
      );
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F6F8] px-4 py-10">
      <div className="pointer-events-none absolute -top-28 -left-28 h-80 w-80 rounded-full bg-[#142B49]/8 blur-3xl" />
      <div className="pointer-events-none absolute -right-28 -bottom-28 h-80 w-80 rounded-full bg-[#C62845]/10 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-[1000px] overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-xl shadow-[#142B49]/10 md:grid-cols-12">
        <AuthWelcomePanel />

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
              <div className="h-10 w-px shrink-0 bg-[#E2E8F0]" />
              <p className="text-xs font-bold leading-snug text-[#142B49]">
                BPK&amp;DBK Innovation Conceptual
              </p>
            </div>

            {/* Greeting */}
            <div className="mt-7">
              <h1 className="text-3xl font-bold tracking-tight text-[#142B49]">
                ยินดีต้อนรับ
              </h1>
              <p className="mt-1.5 text-sm text-[#64748B]">
                เข้าสู่ระบบเพื่อจัดการผลงานพัฒนาคุณภาพ
              </p>
            </div>

            {errorMessage && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#C62845]/25 bg-[#FCECEF] px-3.5 py-2.5 text-xs text-[#C62845]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C62845]" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                <span>{successMessage}</span>
              </div>
            )}

            {hintMessage && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#142B49]/20 bg-[#EAF0F6] px-3.5 py-2.5 text-xs text-[#142B49]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#142B49]" />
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
                  maxLength={50}
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="Username"
                  aria-label="Username"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white py-3 pr-4 pl-11 text-sm text-[#1B2D40] placeholder-[#94A3B8] transition focus:border-[#142B49] focus:outline-none focus:ring-2 focus:ring-[#142B49]/15"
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
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white py-3 pr-11 pl-11 text-sm text-[#1B2D40] placeholder-[#94A3B8] transition focus:border-[#142B49] focus:outline-none focus:ring-2 focus:ring-[#142B49]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-4 text-[#94A3B8] transition hover:text-[#142B49]"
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
                    className="cursor-pointer text-xs font-medium text-[#274766] transition hover:text-[#C62845]"
                  >
                    ลืมรหัสผ่าน?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full cursor-pointer rounded-xl bg-[#142B49] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D3B60] focus:outline-none focus:ring-2 focus:ring-[#C62845] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-[#64748B]">
              ยังไม่มีบัญชี?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#C62845] underline-offset-4 transition hover:text-[#A91F39] hover:underline"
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
