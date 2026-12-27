import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Send, Clock3, BadgeCheck, XCircle, CheckCircle2, Cpu, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import mentorshipService from "../../../services/mentorshipService";
import Loader from "../../../components/common/Loader";

const statusStyle = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
  COMPLETED: "bg-blue-50 text-blue-700 border-blue-200",
};

export default function StudentMentorshipPage() {
  const [recs, setRecs] = useState([]);
  const [requests, setRequests] = useState([]);
  const [aiStatus, setAiStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState(null);
  const [messageFor, setMessageFor] = useState(null);
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const [r, m, status] = await Promise.all([
        mentorshipService.getRecommendations(),
        mentorshipService.getMyRequests(),
        mentorshipService.getAiStatus().catch(() => null),
      ]);
      setRecs(Array.isArray(r) ? r : []);
      setRequests(Array.isArray(m) ? m : []);
      setAiStatus(status);
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not load mentorship data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const activeFor = (alumniId) =>
    requests.find((r) => r.alumniUserId === alumniId && (r.status === "PENDING" || r.status === "ACCEPTED"));

  const sendRequest = async (alumni) => {
    setSendingId(alumni.alumniId);
    try {
      await mentorshipService.createRequest({ alumniId: alumni.alumniId, message });
      toast.success(`Mentorship request sent to ${alumni.fullName}.`);
      setMessage("");
      setMessageFor(null);
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not send request.");
    } finally {
      setSendingId(null);
    }
  };

  if (loading) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Loader /></div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Mentor Recommendations</h1>
        <p className="mt-2 text-slate-500">
          AI semantic matching (MiniLM embeddings) combined with explainable rules using your career goal, skills and alumni expertise.
          Rule-based fallback works automatically if the AI service is offline.
        </p>
      </div>

      {aiStatus && (
        <div className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${
          aiStatus.available
            ? "border-indigo-200 bg-indigo-50 text-indigo-800"
            : "border-amber-200 bg-amber-50 text-amber-800"
        }`}>
          {aiStatus.available ? <Cpu size={18} className="mt-0.5 shrink-0" /> : <AlertTriangle size={18} className="mt-0.5 shrink-0" />}
          <div>
            <p className="font-semibold">
              {aiStatus.available ? "AI Engine Active" : "Rule-based Fallback Mode"}
            </p>
            <p className="text-xs opacity-90">
              {aiStatus.available
                ? `${aiStatus.strategy} · ${aiStatus.model} · ${aiStatus.engine}`
                : "FastAPI AI service is not reachable. Recommendations are still generated from explainable rules."}
            </p>
            <Link
              to="/student/dashboard/ai-guide"
              className="mt-1.5 inline-block text-xs font-semibold underline"
            >
              Open AI Career Guide →
            </Link>
          </div>
        </div>
      )}

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-blue-700">
          <Sparkles size={18} />
          <h2 className="text-lg font-bold text-slate-900">Recommended Mentors</h2>
        </div>
        {recs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No verified mentors available yet. Ask alumni to mark themselves "Available for mentorship" and get verified.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {recs.map((m) => {
              const active = activeFor(m.userId);
              return (
                <div key={m.alumniId} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-slate-900">{m.fullName}</h3>
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                          {m.aiReason ? `AI ${m.aiScore}% · Overall ${m.matchScore}%` : `Match ${m.matchScore}%`}
                        </span>
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          m.matchEngine === "AI + Rules"
                            ? "bg-indigo-50 text-indigo-700"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {m.matchEngine || "Rule-based"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {(m.currentJobTitle || "Professional")}{m.company ? ` at ${m.company}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {m.department || "Department"} {m.graduationYear ? `· ${m.graduationYear}` : ""} {m.location ? `· ${m.location}` : ""}
                      </p>
                    </div>
                    <Link to={`/alumni/${m.alumniId}`} className="text-sm font-semibold text-blue-700 hover:underline">View</Link>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.aiReason && (
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">{m.aiReason}</span>
                    )}
                    {m.reasons?.filter((r) => r !== m.aiReason).map((r) => (
                      <span key={r} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">{r}</span>
                    ))}
                  </div>

                  {m.skills?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.skills.slice(0, 5).map((s) => (
                        <span key={s} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{s}</span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4">
                    {active ? (
                      <span className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${statusStyle[active.status] || "bg-slate-50 text-slate-700 border-slate-200"}`}>
                        {active.status === "PENDING" ? <Clock3 size={16} /> : <BadgeCheck size={16} />}
                        Request {active.status.toLowerCase()}
                      </span>
                    ) : (
                      <div className="space-y-2">
                        {messageFor === m.alumniId && (
                          <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={2}
                            placeholder="Add a short message (goal / what you need help with)..."
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                          />
                        )}
                        <div className="flex gap-2">
                          {messageFor === m.alumniId ? (
                            <>
                              <button
                                type="button"
                                disabled={sendingId === m.alumniId}
                                onClick={() => sendRequest(m)}
                                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                              >
                                <Send size={15} /> {sendingId === m.alumniId ? "Sending..." : "Send request"}
                              </button>
                              <button type="button" onClick={() => { setMessageFor(null); setMessage(""); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setMessageFor(m.alumniId)}
                              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                            >
                              <Send size={15} /> Request Mentorship
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">My Mentorship Requests</h2>
        <p className="mt-1 text-sm text-slate-500">Track the status of requests you sent.</p>
        {requests.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No requests yet. Pick a recommended mentor above.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div>
                  <p className="font-semibold text-slate-900">{r.alumniName}</p>
                  <p className="text-sm text-slate-500">{r.alumniCurrentJobTitle || "Alumni"}{r.alumniCompany ? ` at ${r.alumniCompany}` : ""}</p>
                  {r.careerGoalSnapshot && <p className="mt-1 text-xs text-slate-500">Goal: {r.careerGoalSnapshot}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle[r.status] || "bg-slate-50 text-slate-700 border-slate-200"}`}>
                    {r.status === "ACCEPTED" ? <CheckCircle2 size={14} /> : r.status === "REJECTED" ? <XCircle size={14} /> : <Clock3 size={14} />}
                    {r.status}
                  </span>
                  {(r.status === "ACCEPTED" || r.status === "COMPLETED") && (
                    <Link to={`/student/dashboard/mentorship/${r.id}`} className="rounded-xl bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                      Open Guidance
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
