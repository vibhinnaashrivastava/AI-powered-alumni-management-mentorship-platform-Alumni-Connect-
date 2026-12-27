
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Building2,
  CalendarDays,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/auth";

const initialForm = {
  fullName: "",
  email: "",
  role: "ALUMNI",
  department: "",
  graduationYear: "",
  collegeCode: "",
  password: "",
  confirmPassword: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  function update(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
      ...(field === "password" ? { confirmPassword: "" } : {}),
    }));
  }

  function validate() {
    const nextErrors = {};

    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = "Enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!["ALUMNI", "STUDENT"].includes(form.role)) {
      nextErrors.role = "Select a valid account type.";
    }

    if (!form.collegeCode.trim()) {
      nextErrors.collegeCode = "Enter your college code.";
    }

    if (!form.department) {
      nextErrors.department = "Select your department.";
    }

    if (!form.graduationYear) {
      nextErrors.graduationYear = "Select your graduation year.";
    }

    if (form.password.length < 8) {
      nextErrors.password = "Password must contain at least 8 characters.";
    } else if (
      !/[A-Za-z]/.test(form.password) ||
      !/\d/.test(form.password)
    ) {
      nextErrors.password =
        "Include at least one letter and one number.";
    }

    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (!form.acceptTerms) {
      nextErrors.acceptTerms = "Please accept the terms to continue.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      toast.error("Please correct the highlighted fields.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
        department: form.department,
        graduationYear: Number(form.graduationYear),
        collegeCode: form.collegeCode.trim(),
      };

      const response = await register(payload);

      toast.success(
        response?.message || "Registration completed successfully."
      );

      const destination =
        response?.user?.role === "STUDENT"
          ? "/student/dashboard"
          : "/alumni/dashboard";
      navigate(destination, { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Registration failed. Please check the server and try again.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="mb-8 inline-flex items-center gap-3">
          <div className="rounded-xl bg-blue-700 p-2.5 text-white">
            <GraduationCap size={27} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-[#0B1739]">
              AlumniConnect
            </p>
            <p className="text-xs text-slate-500">
              Your community. Your future.
            </p>
          </div>
        </Link>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-8">
            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              JOIN OUR COMMUNITY
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
              Create your account
            </h1>

            <p className="mt-3 leading-7 text-slate-500">
              Connect with graduates, explore opportunities, and build
              lifelong relationships with your institution.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Full name
              </label>

              <div className="relative">
                <UserRound
                  size={19}
                  className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="fullName"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(e) => update("fullName", e.target.value)}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(errors.fullName)}
                  className={`${inputClass} pl-11 ${
                    errors.fullName ? "border-red-400" : ""
                  }`}
                />
              </div>

              {errors.fullName && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`${inputClass} pl-11 ${
                    errors.email ? "border-red-400" : ""
                  }`}
                />
              </div>

              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="role"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Account type
              </label>

              <select
                id="role"
                value={form.role}
                onChange={(e) => update("role", e.target.value)}
                className={inputClass}
              >
                <option value="ALUMNI">Alumni / Graduate</option>
                <option value="STUDENT">Current Student</option>
              </select>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Admin accounts are created separately by authorized
                institution administrators.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="department"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Department
                </label>

                <div className="relative">
                  <Building2
                    size={18}
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    id="department"
                    value={form.department}
                    onChange={(e) => update("department", e.target.value)}
                    className={`${inputClass} pl-9`}
                    aria-invalid={Boolean(errors.department)}
                  >
                    <option value="">Select department</option>
                    <option value="CSE">Computer Science</option>
                    <option value="IT">Information Technology</option>
                    <option value="ECE">Electronics & Communication</option>
                    <option value="EE">Electrical Engineering</option>
                    <option value="ME">Mechanical Engineering</option>
                    <option value="CE">Civil Engineering</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                {errors.department && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.department}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="graduationYear"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Graduation year
                </label>

                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    id="graduationYear"
                    value={form.graduationYear}
                    onChange={(e) =>
                      update("graduationYear", e.target.value)
                    }
                    className={`${inputClass} pl-9`}
                    aria-invalid={Boolean(errors.graduationYear)}
                  >
                    <option value="">Select year</option>
                    {Array.from(
                      { length: 50 },
                      (_, index) => 2026 - index
                    ).map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>

                {errors.graduationYear && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.graduationYear}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="collegeCode"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                College code / alumni identifier
              </label>

              <input
                id="collegeCode"
                value={form.collegeCode}
                onChange={(e) => update("collegeCode", e.target.value)}
                placeholder="Enter your institution identifier"
                aria-invalid={Boolean(errors.collegeCode)}
                className={inputClass}
              />

              {errors.collegeCode && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.collegeCode}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  placeholder="At least 8 characters"
                  aria-invalid={Boolean(errors.password)}
                  className={`${inputClass} pr-12 pl-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Confirm password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={(e) =>
                    update("confirmPassword", e.target.value)
                  }
                  placeholder="Re-enter your password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className={`${inputClass} pr-12 pl-11`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((value) => !value)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <div>
              <label className="flex items-start gap-3 text-sm leading-6 text-slate-600">
                <input
                  type="checkbox"
                  checked={Boolean(form.acceptTerms)}
                  onChange={(e) => update("acceptTerms", e.target.checked)}
                  className="mt-1 accent-blue-700"
                />
                <span>
                  I agree to the platform's terms of service and privacy
                  policy.
                </span>
              </label>

              {errors.acceptTerms && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.acceptTerms}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
              {!loading && <ArrowRight size={18} />}
            </button>

            <div className="flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-800">
              <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
              Your account may require email verification and institutional
              eligibility checks before all features become available.
            </div>
          </form>

          <p className="mt-7 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-blue-700 hover:text-blue-900"
            >
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
