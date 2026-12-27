import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  Globe,
  UserRound,
  RefreshCw,
} from "lucide-react";
import Loader from "../../components/common/Loader";
import alumniService from "../../services/alumniService";

export default function AlumniProfile() {
  const { id } = useParams();
  const [alumni, setAlumni] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    alumniService
      .getProfile(id)
      .then((data) => {
        if (active) {
          setAlumni(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load this alumni profile."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error || !alumni) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-20 text-center">
        <UserRound size={42} className="mx-auto text-slate-400" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Alumni profile not found
        </h1>
        <p className="mt-2 text-slate-500">{error || "This profile does not exist."}</p>
        <Link
          to="/alumni"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
        >
          <RefreshCw size={16} /> Back to Directory
        </Link>
      </main>
    );
  }

  const initials = alumni.fullName
    ?.split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/alumni"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-900"
        >
          <ArrowLeft size={17} />
          Back to Alumni Directory
        </Link>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="h-40 bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700" />

          <div className="px-6 pb-8 sm:px-9">
            <div className="-mt-12 flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-2xl font-bold text-blue-700">
              {initials}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold text-slate-900">
                {alumni.fullName}
              </h1>
              {alumni.verified && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <BadgeCheck size={15} /> Verified Alumni
                </span>
              )}
            </div>

            <p className="mt-2 text-lg text-slate-600">
              {alumni.currentJobTitle || alumni.jobTitle || "Professional"}
              {alumni.company ? ` at ${alumni.company}` : ""}
            </p>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <GraduationCap size={18} className="text-blue-700" />
                {alumni.department || "Department not set"}
                {alumni.graduationYear
                  ? ` · Class of ${alumni.graduationYear}`
                  : ""}
              </span>

              {alumni.company && (
                <span className="flex items-center gap-2">
                  <BriefcaseBusiness size={18} className="text-blue-700" />
                  {alumni.company}
                </span>
              )}

              {alumni.location && (
                <span className="flex items-center gap-2">
                  <MapPin size={18} className="text-blue-700" />
                  {alumni.location}
                </span>
              )}
            </div>
          </div>
        </section>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
            <h2 className="text-xl font-bold text-slate-900">About</h2>
            <p className="mt-4 whitespace-pre-wrap leading-7 text-slate-600">
              {alumni.bio || "No professional bio added yet."}
            </p>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <h2 className="text-xl font-bold text-slate-900">
                Skills & Expertise
              </h2>
              {alumni.skills?.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {alumni.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">No skills listed yet.</p>
              )}
            </div>

            {alumni.mentorshipAreas && (
              <div className="mt-8 border-t border-slate-100 pt-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Mentorship Areas
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {alumni.mentorshipAreas}
                </p>
                {alumni.availableForMentorship && (
                  <p className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Available for mentorship
                  </p>
                )}
              </div>
            )}
          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Professional Links
            </h2>
            <div className="mt-4 space-y-3">
              {alumni.linkedinUrl && (
                <a
                  href={alumni.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm font-medium text-blue-700 hover:bg-blue-50"
                >
                  LinkedIn Profile
                </a>
              )}
              {alumni.portfolioUrl && (
                <a
                  href={alumni.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm font-medium text-blue-700 hover:bg-blue-50"
                >
                  <Globe size={19} /> Portfolio Website
                </a>
              )}
              {alumni.githubUrl && (
                <a
                  href={alumni.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm font-medium text-blue-700 hover:bg-blue-50"
                >
                  GitHub Profile
                </a>
              )}
              {!alumni.linkedinUrl &&
                !alumni.portfolioUrl &&
                !alumni.githubUrl && (
                  <p className="text-sm text-slate-500">
                    No professional links available.
                  </p>
                )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
