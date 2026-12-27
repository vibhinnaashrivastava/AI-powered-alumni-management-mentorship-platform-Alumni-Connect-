import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpenCheck,
  BriefcaseBusiness,
  CalendarDays,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "../../../context/auth";
import alumniService from "../../../services/alumniService";
import AlumniCard from "../../../components/alumni/AlumniCard";
import Loader from "../../../components/common/Loader";

const quickLinks = [
  {
    label: "Alumni Directory",
    description: "Discover graduates by department, company and skills.",
    to: "/alumni",
    icon: Users,
  },
  {
    label: "Set Career Goal",
    description: "Tell us your target role to unlock mentor matches.",
    to: "/student/dashboard/career",
    icon: BookOpenCheck,
  },
  {
    label: "Jobs & Internships",
    description: "Browse opportunities posted by alumni and apply.",
    to: "/jobs",
    icon: BriefcaseBusiness,
  },
  {
    label: "Events",
    description: "Workshops, guest lectures and alumni meetups.",
    to: "/events",
    icon: CalendarDays,
  },
];

export default function StudentOverview() {
  const { user } = useAuth();
  const [career, setCareer] = useState(null);
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      alumniService.getStudentProfile(),
      alumniService.getDirectory({ size: 3 }),
    ]).then(([careerResult, directoryResult]) => {
      if (!active) return;
      if (careerResult.status === "fulfilled") setCareer(careerResult.value);
      if (directoryResult.status === "fulfilled") {
        setAlumni(directoryResult.value?.content || []);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-7 text-white sm:p-9">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <GraduationCap size={15} />
          STUDENT PORTAL
        </span>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
          Welcome, {user?.fullName?.split(" ")[0]}
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-blue-100">
          Discover verified alumni, set your career goal, and prepare for
          mentorship connections that will shape your career.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/alumni"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
          >
            Explore Alumni <ArrowRight size={17} />
          </Link>
          <Link
            to="/student/dashboard/career"
            className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <Sparkles size={17} /> Set Career Goal
          </Link>
        </div>
      </section>

      {career?.careerGoal && (
        <section className="rounded-2xl border border-blue-100 bg-blue-50/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Your Career Goal
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {career.careerGoal}
              </p>
              {career.skills?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {career.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-white px-3 py-1 text-xs font-medium text-blue-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <Link
              to="/student/dashboard/career"
              className="text-sm font-semibold text-blue-700 hover:underline"
            >
              Edit goal →
            </Link>
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.label}
                to={link.to}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Icon size={20} />
                </div>
                <h3 className="mt-4 font-bold text-slate-900 group-hover:text-blue-700">
                  {link.label}
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  {link.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Featured Verified Alumni
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Start exploring profiles from your institution.
            </p>
          </div>
          <Link
            to="/alumni"
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader />
          </div>
        ) : alumni.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {alumni.map((person) => (
              <AlumniCard key={person.id} alumni={person} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No verified alumni profiles available yet.
          </p>
        )}
      </section>
    </div>
  );
}
