import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  BriefcaseBusiness,
  Clock3,
  GraduationCap,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import alumniService from "../../../services/alumniService";
import StatCard from "../../../components/dashboard/StatCard";
import Loader from "../../../components/common/Loader";

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState(null);

  const load = () => {
    Promise.allSettled([
      alumniService.getAdminStats(),
      alumniService.getPendingVerifications(),
    ]).then(([statsResult, pendingResult]) => {
      if (statsResult.status === "fulfilled") setStats(statsResult.value);
      if (pendingResult.status === "fulfilled") setPending(pendingResult.value);
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function review(userId, status) {
    setReviewingId(userId);
    try {
      await alumniService.reviewVerification(userId, status);
      toast.success(`Alumni ${status.toLowerCase()} successfully.`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update status.");
    } finally {
      setReviewingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="mt-2 text-slate-500">
          Monitor platform growth, verify alumni and review engagement.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Users" value={stats?.totalUsers} icon={Users} />
        <StatCard
          label="Verified Alumni"
          value={stats?.verifiedAlumni}
          icon={BadgeCheck}
        />
        <StatCard label="Students" value={stats?.totalStudents} icon={GraduationCap} />
        <StatCard
          label="Pending Verifications"
          value={stats?.pendingVerifications}
          icon={Clock3}
          hint="Requires administrator review"
        />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Pending Alumni Verification Requests
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Confirm academic details against institutional records before
              approval.
            </p>
          </div>
          <Link
            to="/admin/dashboard/verifications"
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            View all →
          </Link>
        </div>

        {pending.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
            <BriefcaseBusiness size={28} className="mx-auto mb-2 text-slate-300" />
            No pending verification requests.
          </div>
        ) : (
          <div className="space-y-3">
            {pending.slice(0, 5).map((request) => (
              <div
                key={request.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {request.fullName}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {request.email} · {request.department} ·{" "}
                    {request.graduationYear || "Year not set"}
                    {request.collegeCode ? ` · ${request.collegeCode}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={reviewingId === request.id}
                    onClick={() => review(request.id, "VERIFIED")}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={reviewingId === request.id}
                    onClick={() => review(request.id, "REJECTED")}
                    className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
