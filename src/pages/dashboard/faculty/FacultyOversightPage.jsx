import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Clock3,
  GraduationCap,
  Handshake,
  ImagePlus,
  Save,
  ShieldAlert,
} from "lucide-react";
import toast from "react-hot-toast";

import facultyService from "../../../services/facultyService";
import alumniService from "../../../services/alumniService";
import uploadService, { resolveUploadUrl } from "../../../services/uploadService";
import StatCard from "../../../components/dashboard/StatCard";
import Loader from "../../../components/common/Loader";

const departments = ["CSE", "IT", "ECE", "EE", "ME", "CE", "OTHER"];
const emptyProfile = {
  designation: "",
  departmentCode: "",
  officeLocation: "",
  officeHours: "",
  specialization: "",
  bio: "",
  profileImage: "",
};
const toStr = (value) => (value == null ? "" : String(value));

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  ACCEPTED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
  COMPLETED: "bg-blue-50 text-blue-700",
};

export default function FacultyOversightPage() {
  const [tab, setTab] = useState("oversight");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [students, setStudents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState(departments);
  const [profile, setProfile] = useState(emptyProfile);
  const fileInputRef = useRef(null);

  const load = () => {
    Promise.allSettled([
      facultyService.getOversightSummary(),
      facultyService.getOversightStudents(),
      facultyService.getOversightMentorship(),
      facultyService.getProfile(),
      alumniService.getDepartments(),
    ]).then(([summaryRes, studentsRes, mentorshipRes, profileRes, deptRes]) => {
      if (summaryRes.status === "fulfilled") setSummary(summaryRes.value);
      if (studentsRes.status === "fulfilled") setStudents(studentsRes.value || []);
      if (mentorshipRes.status === "fulfilled") setRequests(mentorshipRes.value || []);
      if (profileRes.status === "fulfilled" && profileRes.value) {
        const data = profileRes.value;
        setProfile({
          designation: toStr(data.designation),
          departmentCode: toStr(data.departmentCode),
          officeLocation: toStr(data.officeLocation),
          officeHours: toStr(data.officeHours),
          specialization: toStr(data.specialization),
          bio: toStr(data.bio),
          profileImage: toStr(data.profileImage),
        });
      }
      if (deptRes.status === "fulfilled" && Array.isArray(deptRes.value) && deptRes.value.length) {
        setDepartmentOptions(deptRes.value.map((d) => d.code).filter(Boolean));
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const updateField = (field, value) => {
    setProfile((previous) => ({ ...previous, [field]: value }));
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadService.uploadProfilePhoto(file);
      if (!url) throw new Error("Upload did not return an image URL.");
      updateField("profileImage", url);
      toast.success("Photo uploaded. Save your profile to apply it.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Could not upload photo. Use JPG, PNG or WEBP under 5 MB."
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await facultyService.updateProfile({
        designation: profile.designation.trim(),
        departmentCode: profile.departmentCode || null,
        officeLocation: profile.officeLocation.trim(),
        officeHours: profile.officeHours.trim(),
        specialization: profile.specialization.trim(),
        bio: profile.bio.trim(),
        profileImage: profile.profileImage.trim(),
      });
      toast.success("Faculty profile saved.");
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save faculty profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader />
      </div>
    );
  }

  const departmentName = summary?.departmentName || summary?.departmentCode;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Department Oversight & Profile
          </h1>
          <p className="mt-2 text-slate-500">
            {departmentName
              ? `Monitoring ${departmentName} students, alumni and mentorship activity.`
              : "Set your department in your faculty profile to view oversight data."}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {[
            { key: "oversight", label: "Oversight" },
            { key: "profile", label: "My Profile" },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                tab === item.key
                  ? "bg-blue-700 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "oversight" ? (
        <div className="space-y-6">
          {!summary?.departmentCode && (
            <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-amber-800">
              <ShieldAlert size={20} />
              <p className="text-sm font-semibold">
                No department assigned to your faculty profile yet. Switch to
                "My Profile" to select a department.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Department Students"
              value={summary?.studentCount}
              icon={GraduationCap}
            />
            <StatCard
              label="Verified Alumni"
              value={summary?.verifiedAlumniCount}
              icon={BadgeCheck}
            />
            <StatCard
              label="Pending Alumni"
              value={summary?.pendingAlumniCount}
              icon={Clock3}
            />
            <StatCard
              label="Mentorship Requests"
              value={summary?.mentorshipRequestCount}
              icon={Handshake}
              hint={`${summary?.pendingMentorshipCount || 0} pending · ${
                summary?.acceptedMentorshipCount || 0
              } accepted`}
            />
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Students in {summary?.departmentCode || "Your Department"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Read-only view of career goals, interests and skills.
            </p>

            {students.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                No students found in this department.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {students.map((student) => (
                  <div
                    key={student.userId}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900">
                        {student.fullName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {student.email}
                        {student.currentYear ? ` · ${student.currentYear}` : ""}
                        {student.collegeCode ? ` · ${student.collegeCode}` : ""}
                      </p>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">
                      <span className="font-medium">Career goal:</span>{" "}
                      {student.careerGoal || "Not set"}
                    </p>
                    {student.interests && (
                      <p className="mt-1 text-sm text-slate-600">
                        <span className="font-medium">Interests:</span>{" "}
                        {student.interests}
                      </p>
                    )}
                    {student.skills?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {student.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Mentorship Requests
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Requests sent by students in your department.
            </p>

            {requests.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                No mentorship requests yet.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {requests.map((request) => (
                  <div
                    key={request.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-slate-900">
                          {request.studentName}
                        </p>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            statusStyles[request.status] ||
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {request.status}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        Mentor: {request.alumniName}
                        {request.careerGoalSnapshot
                          ? ` · Goal: ${request.careerGoalSnapshot}`
                          : ""}
                      </p>
                      {request.message && (
                        <p className="mt-1 text-xs text-slate-500">
                          {request.message}
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {request.createdAt
                        ? new Date(request.createdAt).toLocaleDateString()
                        : ""}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Faculty Profile
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your department determines which students and mentorship requests
              appear in oversight.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
            {profile.profileImage ? (
              <img
                src={resolveUploadUrl(profile.profileImage)}
                alt="Faculty profile"
                className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-100 text-lg font-bold text-blue-700">
                FN
              </div>
            )}
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Profile Photo
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                JPG, PNG or WEBP · maximum 5 MB
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="ml-auto inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60"
            >
              <ImagePlus size={16} />
              {uploading ? "Uploading..." : "Upload Photo"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="designation" className="mb-2 block text-sm font-medium text-slate-700">
                Designation
              </label>
              <input
                id="designation"
                value={profile.designation}
                onChange={(e) => updateField("designation", e.target.value)}
                placeholder="e.g. Associate Professor"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>
            <div>
              <label htmlFor="departmentCode" className="mb-2 block text-sm font-medium text-slate-700">
                Department
              </label>
              <select
                id="departmentCode"
                value={profile.departmentCode}
                onChange={(e) => updateField("departmentCode", e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              >
                <option value="">Select department</option>
                {departmentOptions.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="officeLocation" className="mb-2 block text-sm font-medium text-slate-700">
                Office Location
              </label>
              <input
                id="officeLocation"
                value={profile.officeLocation}
                onChange={(e) => updateField("officeLocation", e.target.value)}
                placeholder="e.g. Block B, Room 304"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>
            <div>
              <label htmlFor="officeHours" className="mb-2 block text-sm font-medium text-slate-700">
                Office Hours
              </label>
              <input
                id="officeHours"
                value={profile.officeHours}
                onChange={(e) => updateField("officeHours", e.target.value)}
                placeholder="e.g. Mon - Fri, 10:00 AM - 12:00 PM"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="specialization" className="mb-2 block text-sm font-medium text-slate-700">
                Specialization
              </label>
              <input
                id="specialization"
                value={profile.specialization}
                onChange={(e) => updateField("specialization", e.target.value)}
                placeholder="e.g. Software Engineering, Distributed Systems"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="bio" className="mb-2 block text-sm font-medium text-slate-700">
                Bio
              </label>
              <textarea
                id="bio"
                rows={4}
                maxLength={1000}
                value={profile.bio}
                onChange={(e) => updateField("bio", e.target.value)}
                placeholder="Briefly describe your teaching and mentoring focus..."
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Faculty Profile"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
