
import { Link } from "react-router-dom";
import {
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  ArrowUpRight,
  BadgeCheck,
} from "lucide-react";

export default function AlumniCard({ alumni }) {
  const {
    id,
    fullName,
    jobTitle,
    currentJobTitle,
    verified,
    company,
    department,
    graduationYear,
    location,
    skills = [],
    profileImage,
  } = alumni;

  const initials = fullName
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl">
      {/* Card header */}
      <div className="h-20 bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-600" />

      {/* Profile details */}
      <div className="flex flex-1 flex-col px-5 pb-5">
        <div className="-mt-10 mb-4 flex items-end justify-between">
          {profileImage ? (
            <img
              src={profileImage}
              alt={fullName}
              className="h-20 w-20 rounded-2xl border-4 border-white bg-white object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-xl font-bold text-blue-700 shadow-sm">
              {initials || "AL"}
            </div>
          )}

          {/* {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${fullName}'s LinkedIn profile`}
              className="mb-1 rounded-lg border border-slate-200 p-2 text-blue-700 transition hover:bg-blue-50"
            >
              <Linkedin size={18} />
            </a>
          )} */}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700">
            {fullName}
          </h3>
          {verified && (
            <BadgeCheck
              size={17}
              className="text-emerald-600"
              aria-label="Verified alumni"
            />
          )}
        </div>

        <p className="mt-1 min-h-10 text-sm leading-5 text-slate-600">
          {currentJobTitle || jobTitle || "Professional"}
          {company ? ` at ${company}` : ""}
        </p>

        <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
          {department && (
            <div className="flex items-center gap-2">
              <GraduationCap size={17} className="shrink-0 text-blue-600" />
              <span>{department}</span>
              {graduationYear && <span>· {graduationYear}</span>}
            </div>
          )}

          {company && (
            <div className="flex items-center gap-2">
              <BriefcaseBusiness
                size={16}
                className="shrink-0 text-blue-600"
              />
              <span>{company}</span>
            </div>
          )}

          {location && (
            <div className="flex items-center gap-2">
              <MapPin size={16} className="shrink-0 text-blue-600" />
              <span>{location}</span>
            </div>
          )}
        </div>

        {skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
              >
                {skill}
              </span>
            ))}

            {skills.length > 3 && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                +{skills.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-5">
          <Link
            to={`/alumni/${id}`}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-700 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-700 hover:text-white"
          >
            View Profile
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}
