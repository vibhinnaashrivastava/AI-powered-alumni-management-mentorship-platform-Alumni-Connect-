import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ArrowRight, CheckCircle2, PenLine, ShieldCheck, Trophy } from "lucide-react";
import { useAuth } from "../../context/auth";
import storyService from "../../services/storyService";
import Loader from "../../components/common/Loader";

const emptyForm = { title: "", description: "", category: "Career", consentGiven: false };

export default function SuccessStories() {
  const { user } = useAuth();
  const [stories, setStories] = useState([]);
  const [myStories, setMyStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    const requests = [storyService.getPublicStories()];
    if (user?.role === "ALUMNI") requests.push(storyService.getMyStories());
    Promise.allSettled(requests).then(([publicResult, mineResult]) => {
      if (publicResult.status === "fulfilled") setStories(publicResult.value || []);
      if (mineResult && mineResult.status === "fulfilled") setMyStories(mineResult.value || []);
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.role]);

  async function submit(event) {
    event.preventDefault();
    if (!form.consentGiven) {
      toast.error("Please give explicit consent before submitting your story.");
      return;
    }
    setSubmitting(true);
    try {
      await storyService.createStory(form);
      toast.success("Story submitted for admin moderation. Thank you for sharing!");
      setForm(emptyForm);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not submit your story.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleConsent(story) {
    try {
      await storyService.updateConsent(story.id, !story.consentGiven);
      toast.success(story.consentGiven ? "Consent withdrawn — story hidden." : "Consent restored — awaiting review.");
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update consent.");
    }
  }

  return (
    <section className="min-h-screen bg-slate-50">
      <div className="bg-[#0B1739] px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <Trophy size={36} className="text-blue-300" />
          <h1 className="mt-4 text-4xl font-bold">Alumni Success Stories</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-300">
            Real stories from verified alumni who shared their journey with explicit consent
            and administrator approval.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        {loading ? (
          <div className="flex justify-center py-12"><Loader /></div>
        ) : stories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
            No approved stories yet. Verified alumni can submit a story with consent below.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stories.map((story) => (
              <article
                key={story.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6"
              >
                <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {story.category || "Career"}
                </span>
                <h2 className="mt-5 text-xl font-bold text-slate-900">{story.title}</h2>
                <p className="mt-3 flex-1 leading-7 text-slate-600">{story.description}</p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <ShieldCheck size={14} /> Consent given · Admin approved
                </div>
                <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-800">
                    {story.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{story.authorName}</p>
                    <p className="text-xs text-slate-500">{story.batch}</p>
                  </div>
                  <ArrowRight size={18} className="ml-auto text-blue-700" />
                </div>
              </article>
            ))}
          </div>
        )}

        {user?.role === "ALUMNI" && (
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={submit}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <PenLine size={20} className="text-blue-700" /> Share Your Story
              </h2>
              <p className="text-sm text-slate-500">
                Your story is reviewed by an administrator and appears publicly only while your
                consent is active.
              </p>
              <input
                type="text"
                required
                maxLength={160}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Story title *"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Career</option>
                <option>Leadership</option>
                <option>Mentorship</option>
                <option>Entrepreneurship</option>
              </select>
              <textarea
                required
                rows={4}
                maxLength={3000}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your journey and what helped you..."
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
              <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                <input
                  type="checkbox"
                  checked={form.consentGiven}
                  onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })}
                  className="mt-1"
                />
                <span>
                  I explicitly consent to publishing my name, graduation batch and this story on
                  the AlumniConnect public website. I can withdraw consent at any time.
                </span>
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Story for Review"}
              </button>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <CheckCircle2 size={20} className="text-blue-700" /> My Stories & Consent
              </h2>
              {myStories.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">You have not submitted a story yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {myStories.map((story) => (
                    <div key={story.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-slate-900">{story.title}</p>
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {story.moderationStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {story.consentGiven ? "Consent active" : "Consent withdrawn (hidden from public)"}
                      </p>
                      <button
                        type="button"
                        onClick={() => toggleConsent(story)}
                        className="mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
                      >
                        {story.consentGiven ? "Withdraw Consent" : "Restore Consent"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
