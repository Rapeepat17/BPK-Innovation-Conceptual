import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import logoBpk from "../../assets/logo-bpk.jpg";
import logoDpk from "../../assets/logo-dpk.webp";
import AuthWelcomePanel from "./components/AuthWelcomePanel";
import { useAuth } from "../../hooks/useAuth";
import { fetchDepartments } from "../../services/masterService";
import type { DepartmentSummary } from "../../types/auth";
import { getDashboardPathByRole } from "../../utils/roleRoutes";

const THAI_EN_NAME_REGEX = /^[\u0E00-\u0E7Fa-zA-Z.\-\s]+$/;
const THAI_EN_PREFIX_REGEX = /^[\u0E00-\u0E7Fa-zA-Z.\s]+$/;
const THAI_EN_TEXT_REGEX = /^[\u0E00-\u0E7Fa-zA-Z\s.\-/()]+$/;
const EMPLOYEE_ID_REGEX = /^[a-zA-Z0-9]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function PasswordVisibilityButton({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3.5 text-slate-400 transition hover:text-[#0b1f3b]"
      aria-label={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
    >
      {visible ? (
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
  );
}

export default function RegisterPage() {
  const { user, isAuthenticated, register } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);

  // Step 1: Personal Info
  const [employeeId, setEmployeeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [namePrefix, setNamePrefix] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("");

  // Step 2: Password & Hint
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordHint, setPasswordHint] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const redirectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchDepartments()
      .then((data) => {
        if (!cancelled) {
          setDepartments(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMessage("ไม่สามารถโหลดรายชื่อหน่วยงานได้");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />;
  }

  function handleNextStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (
      !employeeId.trim() ||
      !departmentId ||
      !namePrefix.trim() ||
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !position.trim()
    ) {
      setErrorMessage("กรุณากรอกข้อมูลในขั้นตอนที่ 1 ให้ครบถ้วน");
      return;
    }

    if (!THAI_EN_PREFIX_REGEX.test(namePrefix.trim())) {
      setErrorMessage("คำนำหน้าชื่อต้องเป็นข้อความ (ตัวอักษร) เท่านั้น");
      return;
    }

    if (!THAI_EN_NAME_REGEX.test(fullName.trim())) {
      setErrorMessage("ชื่อ-นามสกุลต้องเป็นข้อความ (ตัวอักษร) เท่านั้น");
      return;
    }

    if (
      employeeId.trim().length > 10 ||
      !EMPLOYEE_ID_REGEX.test(employeeId.trim())
    ) {
      setErrorMessage(
        "รหัสพนักงานต้องเป็นตัวอักษรภาษาอังกฤษหรือตัวเลข ไม่เกิน 10 ตัวอักษร"
      );
      return;
    }

    if (phone.replace(/\D/g, "").length !== 10) {
      setErrorMessage("กรุณากรอกเบอร์โทรศัพท์ให้ครบ 10 หลัก");
      return;
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      setErrorMessage("รูปแบบ Email ไม่ถูกต้อง");
      return;
    }

    if (!THAI_EN_TEXT_REGEX.test(position.trim())) {
      setErrorMessage("ตำแหน่งต้องเป็นข้อความ (ตัวอักษร) เท่านั้น");
      return;
    }

    setStep(2);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (password.length < 6) {
      setErrorMessage("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    setIsSubmitting(true);

    try {
      const combinedFullName = `${namePrefix.trim()} ${fullName.trim()}`;
      const createdUser = await register({
        employeeId: employeeId.trim(),
        fullName: combinedFullName,
        email: email.trim(),
        password,
        passwordHint: passwordHint.trim() || undefined,
        departmentId: Number(departmentId),
        phone: phone.trim(),
        position: position.trim(),
      });
      setSuccessMessage("สมัครสมาชิกสำเร็จ กำลังกลับไปหน้าเข้าสู่ระบบ...");
      redirectTimerRef.current = window.setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: {
            registeredMessage: "สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ",
            employeeId: createdUser.employeeId,
          },
        });
      }, 1200);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "สมัครสมาชิกไม่สำเร็จ"
      );
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/60 px-4 py-10">
      <div className="pointer-events-none absolute -top-28 -left-28 h-80 w-80 rounded-full bg-[#0b1f3b]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-28 -bottom-28 h-80 w-80 rounded-full bg-red-500/10 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-[1000px] overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-900/12 md:grid-cols-12">
        <AuthWelcomePanel />

        {/* Right White Minimal Form Panel */}
        <section className="flex flex-col justify-center bg-white px-8 py-10 sm:px-14 md:col-span-7">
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

            {/* Heading & Step Indicator */}
            <div className="mt-6 flex items-end justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#0b1f3b]">
                  สมัครสมาชิก
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  {step === 1
                    ? "ขั้นตอนที่ 1/2 : ข้อมูลพนักงาน"
                    : "ขั้นตอนที่ 2/2 : ตั้งค่ารหัสผ่าน"}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={`h-2 rounded-full transition-all ${
                    step === 1 ? "w-6 bg-[#0b1f3b]" : "w-2 bg-slate-300"
                  }`}
                />
                <span
                  className={`h-2 rounded-full transition-all ${
                    step === 2 ? "w-6 bg-red-600" : "w-2 bg-slate-300"
                  }`}
                />
              </div>
            </div>

            {errorMessage && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                <span>{successMessage}</span>
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleNextStep} className="mt-4 space-y-2.5">
                <div className="grid grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    required
                    maxLength={20}
                    value={namePrefix}
                    onChange={(e) =>
                      setNamePrefix(e.target.value.replace(/[0-9]/g, ""))
                    }
                    placeholder="คำนำหน้า"
                    aria-label="คำนำหน้าชื่อ"
                    className="col-span-3 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                  />

                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) =>
                      setFullName(e.target.value.replace(/[0-9]/g, ""))
                    }
                    placeholder="ชื่อ-นามสกุล"
                    aria-label="ชื่อ-นามสกุล"
                    className="col-span-9 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={employeeId}
                    onChange={(e) =>
                      setEmployeeId(e.target.value.replace(/[^a-zA-Z0-9]/g, ""))
                    }
                    placeholder="รหัสพนักงาน"
                    aria-label="รหัสพนักงาน"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                  />

                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    maxLength={12}
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneNumber(e.target.value))}
                    placeholder="เบอร์โทรศัพท์"
                    aria-label="เบอร์โทรศัพท์"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                  />
                </div>

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  aria-label="Email"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                />

                <div className="relative">
                  <select
                    required
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    aria-label="หน่วยงาน"
                    className={`h-10 w-full appearance-none rounded-xl border border-slate-200 bg-white pr-9 pl-3.5 text-sm transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10 ${
                      departmentId ? "text-slate-900" : "text-slate-400"
                    }`}
                  >
                    <option value="">เลือกหน่วยงาน</option>
                    {departments.map((dept) => (
                      <option
                        key={dept.departmentId}
                        value={dept.departmentId}
                        className="text-slate-900"
                      >
                        {dept.departmentName}
                      </option>
                    ))}
                  </select>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>

                <input
                  type="text"
                  required
                  value={position}
                  onChange={(e) =>
                    setPosition(e.target.value.replace(/[0-9]/g, ""))
                  }
                  placeholder="ตำแหน่ง"
                  aria-label="ตำแหน่ง"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                />

                <button
                  type="submit"
                  className="mt-2 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#071c3a] to-[#12396b] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#071c3a]/25 transition hover:from-[#0b2750] hover:to-[#184885] focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  ถัดไป →
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (อย่างน้อย 6 ตัว)"
                    aria-label="Password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-11 pl-4 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                  />
                  <PasswordVisibilityButton
                    visible={showPassword}
                    onToggle={() => setShowPassword((prev) => !prev)}
                  />
                </div>

                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="ยืนยัน Password"
                    aria-label="ยืนยัน Password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-11 pl-4 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                  />
                  <PasswordVisibilityButton
                    visible={showConfirmPassword}
                    onToggle={() => setShowConfirmPassword((prev) => !prev)}
                  />
                </div>

                <input
                  type="text"
                  maxLength={255}
                  value={passwordHint}
                  onChange={(e) => setPasswordHint(e.target.value)}
                  placeholder="คำใบ้รหัสผ่าน (ไม่บังคับ)"
                  aria-label="คำใบ้รหัสผ่าน"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0b1f3b] focus:outline-none focus:ring-2 focus:ring-[#0b1f3b]/10"
                />

                <div className="mt-2 space-y-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#071c3a] to-[#12396b] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#071c3a]/25 transition hover:from-[#0b2750] hover:to-[#184885] focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? "กำลังสมัคร..." : "สมัครสมาชิก"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setStep(1);
                    }}
                    className="w-full cursor-pointer rounded-xl py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-[#0b1f3b]"
                  >
                    ← ย้อนกลับ
                  </button>
                </div>
              </form>
            )}

            <p className="mt-5 text-center text-xs text-slate-500">
              มีบัญชีอยู่แล้ว?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#0b1f3b] underline-offset-4 transition hover:text-red-600 hover:underline"
              >
                เข้าสู่ระบบ
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
