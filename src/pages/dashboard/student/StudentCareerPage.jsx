import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import alumniService from "../../../services/alumniService";
import Loader from "../../../components/common/Loader";

const emptyForm = {
  careerGoal: "",
  preferredIndustry: "",
  interests: "",
  currentYear: "",
  skills: "",
};

export default function StudentCareerPage() {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    alumniService
      .getStudentProfile()
      .then((data) => {
        if (!active || !data) return;
        setForm({
          careerGoal: data.careerGoal || "",
          preferredIndustry: data.preferredIndustry || "",
          interests: data.interests || "",
          currentYear: data.currentYear || "",
          skills: Array.isArray(data.skills) ? data.skills.join(", ") : "",
        });
      })
      .catch(() => {
        if (active) toast.error("Unable to load your career profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await alumniService.updateStudentProfile({
        careerGoal: form.careerGoal.trim(),
        preferredIndustry: form.preferredIndustry.trim(),
        interests: form.interests.trim(),
        currentYear: form.currentYear.trim(),
        skills: form.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });
      toast.success("Career profile saved. This powers your mentor matches.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not save your career profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader />
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Career Goal</h1>
        <p className="mt-2 text-slate-500">
          Tell us what you want to become so we can surface relevant alumni and
          mentors.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
          <div className="flex items-start gap-2">
            <Sparkles size={18} className="mt-0.5 shrink-0" />
            <span>
              Your career goal, skills and interests are used by the AI mentor
              recommendation feature to rank suitable alumni.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="careerGoal" className="mb-2 block text-sm font-semibold text-slate-700">
              Career goal
            </label>
            <input
              id="careerGoal"
              value={form.careerGoal}
              onChange={(e) => update("careerGoal", e.target.value)}
              placeholder="e.g. Java Backend Developer"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="preferredIndustry" className="mb-2 block text-sm font-semibold text-slate-700">
              Preferred industry
            </label>
            <input
              id="preferredIndustry"
              value={form.preferredIndustry}
              onChange={(e) => update("preferredIndustry", e.target.value)}
              placeholder="e.g. IT, Cloud, Finance"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="currentYear" className="mb-2 block text-sm font-semibold text-slate-700">
              Current academic year
            </label>
            <select
              id="currentYear"
              value={form.currentYear}
              onChange={(e) => update("currentYear", e.target.value)}
              className={inputClass}
            >
              <option value="">Select year</option>
              <option value="First Year">First Year</option>
              <option value="Second Year">Second Year</option>
              <option value="Third Year">Third Year</option>
              <option value="Final Year">Final Year</option>
            </select>
          </div>

          <div>
            <label htmlFor="skills" className="mb-2 block text-sm font-semibold text-slate-700">
              Skills
            </label>
            <input
              id="skills"
              value={form.skills}
              onChange={(e) => update("skills", e.target.value)}
              placeholder="Java, SQL, Spring Boot"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="interests" className="mb-2 block text-sm font-semibold text-slate-700">
            Interests
          </label>
          <textarea
            id="interests"
            rows={3}
            value={form.interests}
            onChange={(e) => update("interests", e.target.value)}
            placeholder="Backend development, distributed systems, open source..."
            className={inputClass}
          />
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Career Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
