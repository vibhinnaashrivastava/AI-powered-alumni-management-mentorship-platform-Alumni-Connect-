import { Link } from "react-router-dom";
import { CalendarDays, ClipboardList, Users } from "lucide-react";
import { useAuth } from "../../../context/auth";

export default function FacultyOverview() {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-7 text-white sm:p-9">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Welcome, {user?.fullName?.split(" ")[0]}
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-blue-100">
          Browse verified alumni profiles and coordinate student-alumni
          engagement activities.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          to="/faculty/dashboard/oversight"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
        >
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <ClipboardList size={20} />
          </div>
          <h2 className="mt-4 font-bold text-slate-900">Department Oversight</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review department students, alumni verification counts, mentorship
            activity and your faculty profile.
          </p>
        </Link>

        <Link
          to="/alumni"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
        >
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <Users size={20} />
          </div>
          <h2 className="mt-4 font-bold text-slate-900">Alumni Directory</h2>
          <p className="mt-1 text-sm text-slate-500">
            Discover alumni by department, batch, company and skills.
          </p>
        </Link>

        <Link
          to="/events"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
        >
          <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
            <CalendarDays size={20} />
          </div>
          <h2 className="mt-4 font-bold text-slate-900">Events</h2>
          <p className="mt-1 text-sm text-slate-500">
            View institutional workshops, lectures and alumni meets.
          </p>
        </Link>
      </div>
    </div>
  );
}
