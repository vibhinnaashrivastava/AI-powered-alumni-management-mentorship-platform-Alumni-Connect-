
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/auth";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = form.email.trim().toLowerCase();

    if (!email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await login({
        email,
        password: form.password,
      });

      toast.success(response?.message || "Login successful!");

      const role = response?.user?.role?.toUpperCase();
      const dashboardByRole = {
        ADMIN: "/admin/dashboard",
        ALUMNI: "/alumni/dashboard",
        STUDENT: "/student/dashboard",
        FACULTY: "/faculty/dashboard",
      };

      const destination =
        location.state?.from?.pathname || dashboardByRole[role] || "/";
      navigate(destination, { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Login failed. Please check your credentials.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 flex items-center justify-center">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">

        <div className="hidden bg-gradient-to-br from-blue-700 to-indigo-900 p-10 text-white md:flex md:flex-col md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/15 p-3">
                <GraduationCap size={30} />
              </div>
              <div>
                <h1 className="text-2xl font-bold">AlumniConnect</h1>
                <p className="text-sm text-blue-100">
                  Your community. Your future.
                </p>
              </div>
            </div>

            <h2 className="mt-20 text-4xl font-bold leading-tight">
              Welcome back to your community.
            </h2>

            <p className="mt-5 leading-7 text-blue-100">
              Connect with alumni, find mentors, explore career
              opportunities, and build lifelong relationships.
            </p>
          </div>

          <p className="text-sm text-blue-100">
            Connections that last a lifetime.
          </p>
        </div>

        <div className="flex items-center px-6 py-10 sm:px-10 md:py-14">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex items-center gap-2 text-blue-700 md:hidden">
              <GraduationCap size={32} />
              <span className="text-2xl font-bold">AlumniConnect</span>
            </div>

            <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
              Member Login
            </p>

            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              Welcome back!
            </h2>

            <p className="mt-2 text-slate-500">
              Sign in to continue to your account.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-slate-700"
                  >
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-sm font-medium text-blue-700 hover:text-blue-900"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <Lock
                    size={19}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-12 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-600">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-blue-700 hover:text-blue-900"
              >
                Create account
              </Link>
            </p>

            <div className="mt-8 border-t border-slate-100 pt-5 text-center">
              <Link
                to="/"
                className="text-sm text-slate-500 hover:text-blue-700"
              >
                ← Back to home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
