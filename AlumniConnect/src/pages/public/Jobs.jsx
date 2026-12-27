import { useEffect, useState } from "react";
import { BriefcaseBusiness, PlusCircle, Building2, Clock3 } from "lucide-react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import jobService from "../../services/jobService";
import { useAuth } from "../../context/auth";
import Loader from "../../components/common/Loader";

const empty = { title: "", company: "", location: "", type: "JOB", description: "", skills: "", applyUrl: "", contactEmail: "" };

export default function Jobs() {
  const { user, isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [myApps, setMyApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [applyingId, setApplyingId] = useState(null);
  const [note, setNote] = useState({});

  const canPost = ["ADMIN", "ALUMNI"].includes(user?.role);
  const isStudent = user?.role === "STUDENT";

  const load = async () => {
    setLoading(true);
    try {
      const [j, a] = await Promise.all([
        jobService.list(),
        isStudent ? jobService.myApplications() : Promise.resolve([]),
      ]);
      setJobs(Array.isArray(j) ? j : []);
      setMyApps(Array.isArray(a) ? a : []);
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not load jobs.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, [isStudent]); // eslint-disable-line

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await jobService.create(form);
      toast.success("Job posted.");
      setForm(empty);
      setShowForm(false);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not post job.");
    } finally { setSaving(false); }
  };

  const apply = async (jobId) => {
    setApplyingId(jobId);
    try {
      await jobService.apply(jobId, { note: note[jobId] || "" });
      toast.success("Application submitted.");
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not apply.");
    } finally { setApplyingId(null); }
  };

  const appliedIds = new Set(myApps.map((a) => a.jobId));

  return (
    <section className="min-h-screen bg-slate-50">
      <div className="bg-[#0B1739] px-5 py-16 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4">
          <div>
            <BriefcaseBusiness size={36} className="text-blue-300" />
            <h1 className="mt-4 text-4xl font-bold">Jobs & Internships</h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-300">Opportunities shared by alumni and the institution for students.</p>
          </div>
          {canPost && (
            <button type="button" onClick={() => setShowForm((v) => !v)} className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-800 hover:bg-blue-50">
              <PlusCircle size={17} /> {showForm ? "Close" : "Post Opportunity"}
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        {showForm && canPost && (
          <form onSubmit={create} className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Post Job / Internship</h2>
            <p className="mt-1 text-sm text-slate-500">Alumni/Admin can post opportunities for students.</p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input name="title" value={form.title} onChange={onChange} placeholder="Title *" className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" required />
              <input name="company" value={form.company} onChange={onChange} placeholder="Company *" className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" required />
              <input name="location" value={form.location} onChange={onChange} placeholder="Location" className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <select name="type" value={form.type} onChange={onChange} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500">
                <option value="JOB">Job</option>
                <option value="INTERNSHIP">Internship</option>
              </select>
              <input name="skills" value={form.skills} onChange={onChange} placeholder="Skills (comma separated)" className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 sm:col-span-2" />
              <input name="applyUrl" value={form.applyUrl} onChange={onChange} placeholder="Apply URL (optional)" className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <input name="contactEmail" value={form.contactEmail} onChange={onChange} placeholder="Contact email (optional)" className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <textarea name="description" value={form.description} onChange={onChange} placeholder="Description" rows={3} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 sm:col-span-2" />
            </div>
            <div className="mt-4 flex justify-end">
              <button type="submit" disabled={saving} className="cursor-pointer rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">{saving ? "Posting..." : "Post"}</button>
            </div>
          </form>
        )}

        {loading ? <div className="flex justify-center py-10"><Loader /></div> : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">No opportunities yet. {canPost ? "Post the first one." : "Check back soon."}</div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {jobs.map((job) => {
              const applied = job.applied || appliedIds.has(job.id);
              return (
                <article key={job.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${job.type === "INTERNSHIP" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>{job.type}</span>
                    <span className="text-xs text-slate-500">{job.applicationCount ?? 0} applicants</span>
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-slate-900">{job.title}</h2>
                  <p className="mt-1 flex items-center gap-2 text-sm text-slate-600"><Building2 size={15} className="text-blue-700" /> {job.company}{job.location ? ` · ${job.location}` : ""}</p>
                  {job.description && <p className="mt-3 text-sm leading-6 text-slate-600">{job.description}</p>}
                  {job.skills && <p className="mt-3 text-xs text-slate-500"><span className="font-semibold">Skills:</span> {job.skills}</p>}
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><Clock3 size={14} /> {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : ""}</span>
                    <span>Posted by {job.postedByName || "Institution"}{job.postedByRole ? ` (${job.postedByRole})` : ""}</span>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {job.applyUrl && <a href={job.applyUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-blue-700 hover:underline">External apply link</a>}
                    {isStudent ? (
                      applied ? (
                        <span className="rounded-xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">Applied</span>
                      ) : (
                        <div className="flex w-full flex-col gap-2 sm:flex-row">
                          <input value={note[job.id] || ""} onChange={(e) => setNote((p) => ({ ...p, [job.id]: e.target.value }))} placeholder="Short note (optional)" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
                          <button type="button" disabled={applyingId === job.id} onClick={() => apply(job.id)} className="cursor-pointer rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">{applyingId === job.id ? "..." : "Apply"}</button>
                        </div>
                      )
                    ) : !isAuthenticated ? (
                      <Link to="/login" className="rounded-xl border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">Login as student to apply</Link>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {isStudent && myApps.length > 0 && (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">My Applications</h2>
            <div className="mt-4 space-y-3">
              {myApps.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                  <div><p className="font-semibold text-slate-900">{a.jobTitle}</p><p className="text-slate-500">{a.company} · {a.type}</p></div>
                  <span className="text-xs text-slate-500">{a.createdAt ? new Date(a.createdAt).toLocaleString() : ""}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
