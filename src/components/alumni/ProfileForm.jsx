import { useRef, useState } from "react";
import toast from "react-hot-toast";
import uploadService, { resolveUploadUrl } from "../../services/uploadService";

const initialProfile = {
  fullName: "",
  email: "",
  profileImage: "",
  department: "",
  graduationYear: "",
  currentJobTitle: "",
  company: "",
  industry: "",
  degree: "",
  location: "",
  skills: "",
  bio: "",
  linkedinUrl: "",
  portfolioUrl: "",
  githubUrl: "",
  mentorshipAreas: "",
  availableForMentorship: false,
};

const departments = ["CSE", "IT", "ECE", "EE", "ME", "CE", "OTHER"];

const toStr = (v) => (v == null ? "" : String(v));

export default function ProfileForm({
  initialData = {},
  onSubmit,
  loading = false,
}) {
  const [form, setForm] = useState(() => {
    const merged = { ...initialProfile, ...initialData };
    return {
      ...merged,
      fullName: toStr(merged.fullName),
      email: toStr(merged.email),
      profileImage: toStr(merged.profileImage),
      department: toStr(merged.department),
      graduationYear: merged.graduationYear ?? "",
      currentJobTitle: toStr(merged.currentJobTitle),
      company: toStr(merged.company),
      industry: toStr(merged.industry),
      degree: toStr(merged.degree),
      location: toStr(merged.location),
      skills: Array.isArray(initialData.skills)
        ? initialData.skills.join(", ")
        : toStr(merged.skills),
      bio: toStr(merged.bio),
      linkedinUrl: toStr(merged.linkedinUrl),
      portfolioUrl: toStr(merged.portfolioUrl),
      githubUrl: toStr(merged.githubUrl),
      mentorshipAreas: toStr(merged.mentorshipAreas),
      availableForMentorship: Boolean(merged.availableForMentorship),
    };
  });

  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadService.uploadProfilePhoto(file);
      if (!url) throw new Error("Upload did not return an image URL.");
      setForm((previous) => ({ ...previous, profileImage: url }));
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!toStr(form.fullName).trim()) nextErrors.fullName = "Full name is required.";
    if (!form.department) nextErrors.department = "Please select your department.";
    if (
      form.graduationYear &&
      (!/^\d{4}$/.test(String(form.graduationYear)) ||
        Number(form.graduationYear) < 1950 ||
        Number(form.graduationYear) > new Date().getFullYear() + 6)
    ) {
      nextErrors.graduationYear = "Enter a valid graduation year.";
    }
    ["linkedinUrl", "portfolioUrl", "githubUrl"].forEach((f) => {
      const val = toStr(form[f]).trim();
      if (val && !/^https?:\/\/.+/i.test(val)) {
        nextErrors[f] = "Enter a valid URL starting with http:// or https://.";
      }
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit?.({
      fullName: toStr(form.fullName).trim(),
      profileImage: toStr(form.profileImage).trim(),
      department: form.department,
      graduationYear: form.graduationYear ? Number(form.graduationYear) : null,
      currentJobTitle: toStr(form.currentJobTitle).trim(),
      company: toStr(form.company).trim(),
      industry: toStr(form.industry).trim(),
      degree: toStr(form.degree).trim(),
      location: toStr(form.location).trim(),
      skills: toStr(form.skills).split(",").map((s) => s.trim()).filter(Boolean),
      bio: toStr(form.bio).trim(),
      linkedinUrl: toStr(form.linkedinUrl).trim(),
      portfolioUrl: toStr(form.portfolioUrl).trim(),
      githubUrl: toStr(form.githubUrl).trim(),
      mentorshipAreas: toStr(form.mentorshipAreas).trim(),
      availableForMentorship: Boolean(form.availableForMentorship),
    });
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100";
  const labelClass = "mb-2 block text-sm font-medium text-slate-700";
  const errorClass = "mt-1 text-xs text-red-600";

  return (
    <form onSubmit={handleSubmit} className="space-y-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Edit Your Profile</h2>
        <p className="mt-2 text-sm text-slate-500">Keep your academic and professional information up to date.</p>
      </div>

      <section>
        <h3 className="mb-4 border-b border-slate-100 pb-3 font-semibold text-slate-900">Basic Information</h3>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className={labelClass}>Full Name *</label>
            <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} placeholder="Enter your full name" className={inputClass} required />
            {errors.fullName && <p className={errorClass}>{errors.fullName}</p>}
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>Email Address</label>
            <input id="email" type="email" value={form.email} readOnly className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-500`} />
            <p className="mt-1 text-xs text-slate-400">Your registered email is read-only.</p>
          </div>
          <div>
            <label htmlFor="department" className={labelClass}>Department *</label>
            <select id="department" name="department" value={form.department} onChange={handleChange} className={inputClass} required>
              <option value="">Select department</option>
              {departments.map((department) => (
                <option key={department} value={department}>{department}</option>
              ))}
            </select>
            {errors.department && <p className={errorClass}>{errors.department}</p>}
          </div>
          <div>
            <label htmlFor="graduationYear" className={labelClass}>Graduation Year</label>
            <input id="graduationYear" name="graduationYear" type="number" min="1950" max={new Date().getFullYear() + 6} value={form.graduationYear} onChange={handleChange} placeholder="e.g. 2023" className={inputClass} />
            {errors.graduationYear && <p className={errorClass}>{errors.graduationYear}</p>}
          </div>
          <div>
            <label htmlFor="degree" className={labelClass}>Degree</label>
            <input id="degree" name="degree" value={form.degree} onChange={handleChange} placeholder="e.g. B.Tech" className={inputClass} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
          {form.profileImage ? (
            <img
              src={resolveUploadUrl(form.profileImage)}
              alt="Profile preview"
              className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-100 text-lg font-bold text-blue-700">
              {toStr(form.fullName).trim().slice(0, 2).toUpperCase() || "AC"}
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-slate-900">Profile Photo</p>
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
            className="ml-auto rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Upload Photo"}
          </button>
        </div>
      </section>

      <section>
        <h3 className="mb-4 border-b border-slate-100 pb-3 font-semibold text-slate-900">Professional Information</h3>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="currentJobTitle" className={labelClass}>Current Job Title</label>
            <input id="currentJobTitle" name="currentJobTitle" value={form.currentJobTitle} onChange={handleChange} placeholder="e.g. Software Engineer" className={inputClass} />
          </div>
          <div>
            <label htmlFor="company" className={labelClass}>Company</label>
            <input id="company" name="company" value={form.company} onChange={handleChange} placeholder="Company name" className={inputClass} />
          </div>
          <div>
            <label htmlFor="industry" className={labelClass}>Industry</label>
            <input id="industry" name="industry" value={form.industry} onChange={handleChange} placeholder="e.g. Information Technology" className={inputClass} />
          </div>
          <div>
            <label htmlFor="location" className={labelClass}>Current Location</label>
            <input id="location" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Bengaluru, India" className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="skills" className={labelClass}>Skills</label>
            <input id="skills" name="skills" value={form.skills} onChange={handleChange} placeholder="Java, Spring Boot, MySQL" className={inputClass} />
            <p className="mt-1 text-xs text-slate-400">Separate skills with commas.</p>
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-4 border-b border-slate-100 pb-3 font-semibold text-slate-900">Mentorship (important for "Find Mentors")</h3>
        <div className="space-y-4">
          <label className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <input type="checkbox" name="availableForMentorship" checked={Boolean(form.availableForMentorship)} onChange={handleChange} className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700" />
            <div>
              <p className="text-sm font-semibold text-slate-900">I am available for mentorship</p>
              <p className="mt-1 text-xs text-slate-600">Enable this so students can see you in "Find Mentors" and send requests. (Your account must also be admin-verified to appear.)</p>
            </div>
          </label>
          <div>
            <label htmlFor="mentorshipAreas" className={labelClass}>Mentorship Areas</label>
            <input id="mentorshipAreas" name="mentorshipAreas" value={form.mentorshipAreas} onChange={handleChange} placeholder="e.g. Java Backend, Interview Prep, Career Guidance" className={inputClass} />
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-4 border-b border-slate-100 pb-3 font-semibold text-slate-900">About & Links</h3>
        <div className="space-y-5">
          <div>
            <label htmlFor="bio" className={labelClass}>Professional Bio</label>
            <textarea id="bio" name="bio" value={form.bio} onChange={handleChange} rows={4} maxLength={1000} placeholder="Tell the community about your experience and interests..." className={inputClass} />
            <p className="mt-1 text-right text-xs text-slate-400">{(form.bio || "").length}/1000</p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="linkedinUrl" className={labelClass}>LinkedIn Profile URL</label>
              <input id="linkedinUrl" name="linkedinUrl" value={form.linkedinUrl} onChange={handleChange} placeholder="https://linkedin.com/in/..." className={inputClass} />
              {errors.linkedinUrl && <p className={errorClass}>{errors.linkedinUrl}</p>}
            </div>
            <div>
              <label htmlFor="portfolioUrl" className={labelClass}>Portfolio / Website URL</label>
              <input id="portfolioUrl" name="portfolioUrl" value={form.portfolioUrl} onChange={handleChange} placeholder="https://..." className={inputClass} />
              {errors.portfolioUrl && <p className={errorClass}>{errors.portfolioUrl}</p>}
            </div>
            <div>
              <label htmlFor="githubUrl" className={labelClass}>GitHub URL</label>
              <input id="githubUrl" name="githubUrl" value={form.githubUrl} onChange={handleChange} placeholder="https://github.com/..." className={inputClass} />
              {errors.githubUrl && <p className={errorClass}>{errors.githubUrl}</p>}
            </div>
          </div>
        </div>
      </section>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="cursor-pointer rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </form>
  );
}
