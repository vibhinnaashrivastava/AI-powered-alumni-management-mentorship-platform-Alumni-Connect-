import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BookOpen, BriefcaseBusiness, CalendarDays, Check, X } from "lucide-react";
import Loader from "../../../components/common/Loader";
import moderationService from "../../../services/moderationService";

export default function AdminModeration() {
  const [queue, setQueue] = useState({ jobs: [], events: [], stories: [] });
  const [reasons, setReasons] = useState({});
  const [busy, setBusy] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    moderationService
      .getQueue()
      .then((data) => setQueue(data || { jobs: [], events: [], stories: [] }))
      .catch(() => toast.error("Unable to load moderation queue."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function review(kind, id, status) {
    setBusy(`${kind}-${id}`);
    try {
      const reason = reasons[`${kind}-${id}`] || "";
      if (kind === "job") await moderationService.reviewJob(id, status, reason);
      else if (kind === "event") await moderationService.reviewEvent(id, status, reason);
      else await moderationService.reviewStory(id, status, reason);
      toast.success(`${kind.charAt(0).toUpperCase() + kind.slice(1)} ${status.toLowerCase()}.`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update moderation status.");
    } finally {
      setBusy(null);
    }
  }

  function reasonInput(key) {
    return (
      <input
        type="text"
        value={reasons[key] || ""}
        onChange={(e) => setReasons((prev) => ({ ...prev, [key]: e.target.value }))}
        placeholder="Optional reason (visible to author)"
        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500 sm:w-64"
      />
    );
  }

  function actions(kind, item) {
    const key = `${kind}-${item.id}`;
    return (
      <div className="flex flex-wrap items-center gap-2">
        {reasonInput(key)}
        <button
          type="button"
          disabled={busy === key}
          onClick={() => review(kind, item.id, "APPROVED")}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          <Check size={14} /> Approve
        </button>
        <button
          type="button"
          disabled={busy === key}
          onClick={() => review(kind, item.id, "REJECTED")}
          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
        >
          <X size={14} /> Reject
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader />
      </div>
    );
  }

  const total =
    (queue.jobs?.length || 0) +
    (queue.events?.length || 0) +
    (queue.stories?.length || 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Content Moderation</h1>
        <p className="mt-2 text-slate-500">
          Review alumni-submitted jobs, events and success stories before they go live.
          {total === 0 ? " Queue is clear." : ` ${total} item(s) awaiting review.`}
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <BriefcaseBusiness size={19} className="text-blue-700" /> Pending Jobs & Internships
        </h2>
        {!queue.jobs?.length ? (
          <p className="mt-4 text-sm text-slate-500">No pending job postings.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {queue.jobs.map((job) => (
              <div key={job.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">{job.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {job.company} · {job.location || "Location not set"} · {job.type} · by {job.postedByName}
                </p>
                {job.description && (
                  <p className="mt-2 text-sm text-slate-600">{job.description}</p>
                )}
                <div className="mt-3">{actions("job", job)}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <CalendarDays size={19} className="text-blue-700" /> Pending Events
        </h2>
        {!queue.events?.length ? (
          <p className="mt-4 text-sm text-slate-500">No pending events.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {queue.events.map((event) => (
              <div key={event.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">{event.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {event.category || "Event"} · {event.mode || "Mode not set"} · {event.location || "TBA"} · by{" "}
                  {event.createdByName}
                </p>
                {event.description && (
                  <p className="mt-2 text-sm text-slate-600">{event.description}</p>
                )}
                <div className="mt-3">{actions("event", event)}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <BookOpen size={19} className="text-blue-700" /> Pending Success Stories (Consent Required)
        </h2>
        {!queue.stories?.length ? (
          <p className="mt-4 text-sm text-slate-500">No pending success stories.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {queue.stories.map((story) => (
              <div key={story.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">{story.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {story.authorName} · {story.batch} · {story.category} ·{" "}
                  {story.consentGiven ? "Consent given" : "Consent withdrawn"}
                </p>
                <p className="mt-2 text-sm text-slate-600">{story.description}</p>
                <div className="mt-3">{actions("story", story)}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
