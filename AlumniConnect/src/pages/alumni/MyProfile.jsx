
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseBusiness,
  Clock3,
  GraduationCap,
  MapPin,
  Pencil,
  RefreshCw,
  UserRound,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import ProfileForm from "../../components/alumni/ProfileForm";
import alumniService from "../../services/alumniService";
import { resolveUploadUrl } from "../../services/uploadService";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../context/auth";

export default function MyProfile() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await alumniService.getMyProfile();
      const data = response?.data ?? response?.user ?? response;

      setProfile(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSave = async (profileData) => {
    try {
      setSaving(true);

      const response = await alumniService.updateMyProfile(profileData);
      const updatedProfile =
        response?.data ?? response?.user ?? response;

      setProfile(updatedProfile);
      updateUser({
        fullName: updatedProfile.fullName,
        department: updatedProfile.department,
        graduationYear: updatedProfile.graduationYear,
      });
      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Could not update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="font-medium text-red-600">{error}</p>

        <button
          type="button"
          onClick={loadProfile}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-white hover:bg-blue-800"
        >
          <RefreshCw size={17} />
          Try Again
        </button>

        <p className="mt-4 text-sm text-slate-500">
          The profile API must be available to load your saved information.
        </p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <UserRound size={40} className="mx-auto text-slate-400" />
        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Profile not found
        </h2>
        <p className="mt-2 text-slate-500">
          Please sign in and try again.
        </p>
      </div>
    );
  }

  const fullName = profile.fullName || "Alumni Member";
  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const skills = Array.isArray(profile.skills)
    ? profile.skills
    : [];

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

        {(() => {
          const status = profile.verificationStatus;
          if (status === "VERIFIED") {
            return (
              <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-800">
                <BadgeCheck size={22} />
                <span className="text-sm font-semibold">
                  Verified Alumni — your profile is visible in the public directory.
                </span>
              </div>
            );
          }
          if (status === "REJECTED") {
            return (
              <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-800">
                <XCircle size={22} />
                <span className="text-sm font-semibold">
                  Verification was not approved. Contact your institution administrator.
                </span>
              </div>
            );
          }
          return (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-800">
              <Clock3 size={22} />
              <span className="text-sm font-semibold">
                Verification pending — your profile will appear in the directory after admin approval.
              </span>
            </div>
          );
        })()}

        {editing ? (
          <ProfileForm
            initialData={profile}
            onSubmit={handleSave}
            loading={saving}
          />
        ) : (
          <>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="h-36 bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700" />

              <div className="px-6 pb-7 sm:px-8">
                <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  {profile.profileImage ? (
                    <img
                      src={resolveUploadUrl(profile.profileImage)}
                      alt={fullName}
                      className="h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-sm"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-2xl font-bold text-blue-700 shadow-sm">
                      {initials}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    <Pencil size={17} />
                    Edit Profile
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-bold text-slate-900">
                    {fullName}
                  </h1>
                  {profile.verified && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <BadgeCheck size={15} /> Verified Alumni
                    </span>
                  )}
                </div>

                <p className="mt-2 text-slate-600">
                  {profile.currentJobTitle || "Professional"}
                  {profile.company ? ` at ${profile.company}` : ""}
                </p>

                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                  {profile.department && (
                    <span className="inline-flex items-center gap-2">
                      <GraduationCap size={17} />
                      {profile.department}
                      {profile.graduationYear
                        ? ` · ${profile.graduationYear}`
                        : ""}
                    </span>
                  )}

                  {profile.location && (
                    <span className="inline-flex items-center gap-2">
                      <MapPin size={17} />
                      {profile.location}
                    </span>
                  )}

                  {profile.company && (
                    <span className="inline-flex items-center gap-2">
                      <BriefcaseBusiness size={17} />
                      {profile.company}
                    </span>
                  )}
                </div>
              </div>
            </section>

            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">
                About Me
              </h2>

              <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">
                {profile.bio || "No professional bio added yet."}
              </p>

              <div className="mt-8 border-t border-slate-100 pt-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Skills
                </h2>

                {skills.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-slate-500">
                    No skills added yet.
                  </p>
                )}
              </div>

              <div className="mt-8 border-t border-slate-100 pt-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Professional Links
                </h2>

                <div className="mt-4 flex flex-wrap gap-4">
                  {profile.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-700 hover:underline"
                    >
                      LinkedIn Profile
                    </a>
                  )}

                  {profile.portfolioUrl && (
                    <a
                      href={profile.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-700 hover:underline"
                    >
                      Portfolio
                    </a>
                  )}

                  {!profile.linkedinUrl && !profile.portfolioUrl && (
                    <p className="text-slate-500">
                      No professional links added yet.
                    </p>
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
