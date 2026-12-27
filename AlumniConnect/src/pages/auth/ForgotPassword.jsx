import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, Mail } from "lucide-react";
import toast from "react-hot-toast";
import authService from "../../services/authService";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const result = await authService.forgotPassword(email.trim());
      setMessage(result);
      toast.success("Password reset request processed.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not process your request."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-blue-700">
          <GraduationCap size={28} />
          <span className="text-xl font-extrabold text-[#0B1739]">
            AlumniConnect
          </span>
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">Forgot password?</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Enter your registered email address to generate a password reset
          token.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email address
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
              />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Generate Reset Token"}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        {message && (
          <p className="mt-5 rounded-xl bg-blue-50 p-4 text-sm leading-6 text-blue-800">
            {message}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between text-sm">
          <Link to="/login" className="font-medium text-blue-700 hover:underline">
            ← Back to login
          </Link>
          <Link
            to="/reset-password"
            className="font-medium text-blue-700 hover:underline"
          >
            Have a token?
          </Link>
        </div>
      </div>
    </main>
  );
}
