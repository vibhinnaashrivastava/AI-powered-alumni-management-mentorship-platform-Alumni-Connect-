import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  Pencil,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../../context/auth";
import alumniService from "../../../services/alumniService";

const statusBanner = {
  VERIFIED: {
    icon: BadgeCheck,
    title: "Your alumni profile is verified",
    description:
      "Students can discover your profile and view your professional journey.",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  PENDING: {
    icon: Clock3,
    title: "Verification pending",
    description:
      "An administrator is reviewing your academic details. You are not visible in the public directory yet.",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  REJECTED: {
    icon: XCircle,
    title: "Verification was not approved",
    description:
      "Please check your submitted academic information or contact the institution administrator.",
    className: "border-red-200 bg-red-50 text-red-800",
  },
};

export default function AlumniOverview() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    alumniService
      .getMyProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const status = statusBanner[user?.verificationStatus] || statusBanner.PENDING;
  const StatusIcon = status.icon;

  const filledFields = profile
    ? [
        profile.currentJobTitle,
        profile.company,
        profile.location,
        profile.industry,
        profile.bio,
        profile.linkedinUrl,
        profile.skills?.length > 0,
      ].filter(Boolean).length
    : 0;
  const completeness = Math.round((filledFields / 7) * 100);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-7 text-white sm:p-9">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <Users size={15} />
          ALUMNI PORTAL
        </span>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
          Welcome back, {user?.fullName?.split(" ")[0]}
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-blue-100">
          Keep your professional profile current, reconnect with your college,
          and help the next generation of graduates.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/my-profile"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
          >
            <Pencil size={16} /> Edit Profile
          </Link>
          <Link
            to="/alumni"
            className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Browse Directory <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <div
        className={`flex items-start gap-3 rounded-2xl border p-5 ${status.className}`}
      >
        <StatusIcon size={22} className="mt-0.5 shrink-0" />
        <div>
          <h2 className="font-bold">{status.title}</h2>
          <p className="mt-1 text-sm opacity-90">{status.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <UserRound size={20} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Profile completeness</p>
              <p className="text-2xl font-bold text-slate-900">
                {loading ? "..." : `${completeness}%`}
              </p>
            </div>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-700 transition-all"
              style={{ width: `${completeness}%` }}
            />
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Add your job title, company, location, skills, bio and links so
            students can find you easily.
          </p>
        </section>

        <Link
          to="/my-profile"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
        >
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700">
            <Pencil size={20} />
          </div>
          <h3 className="mt-4 font-bold text-slate-900">Update Professional Info</h3>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Edit your designation, company, skills and mentorship areas.
          </p>
        </Link>

        <Link
          to="/jobs"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
        >
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <BriefcaseBusiness size={20} />
          </div>
          <h3 className="mt-4 font-bold text-slate-900">Jobs & Internships</h3>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Post opportunities for students or share referrals.
          </p>
        </Link>
      </div>

      <Link
        to="/events"
        className="block rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
      >
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
            <CalendarDays size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Institutional Events</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Stay updated on reunions, workshops and guest lectures.
            </p>
          </div>
        </div>
      </Link>
    </div>
  );
}
