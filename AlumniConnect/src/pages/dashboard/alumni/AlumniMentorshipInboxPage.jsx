import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, XCircle, Clock3, CheckCheck } from "lucide-react";
import toast from "react-hot-toast";
import mentorshipService from "../../../services/mentorshipService";
import Loader from "../../../components/common/Loader";

const statusStyle = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
  COMPLETED: "bg-blue-50 text-blue-700 border-blue-200",
};

export default function AlumniMentorshipInboxPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await mentorshipService.getInbox();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not load inbox.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const act = async (id, status) => {
    setActingId(id);
    try {
      await mentorshipService.respond(id, { status });
      toast.success(status === "ACCEPTED" ? "Request accepted." : status === "REJECTED" ? "Request declined." : "Marked completed.");
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || "Action failed.");
    } finally {
      setActingId(null);
    }
  };

  if (loading) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Loader /></div>;
  }

  const pending = items.filter((r) => r.status === "PENDING");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Mentorship Inbox</h1>
        <p className="mt-2 text-slate-500">Review student mentorship requests and guide the next generation.</p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Pending Requests ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No pending requests.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {pending.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{r.studentName}</p>
                    <p className="text-sm text-slate-500">{r.studentEmail} {r.studentDepartment ? `· ${r.studentDepartment}` : ""}</p>
                    {r.careerGoalSnapshot && <p className="mt-1 text-sm text-slate-700"><span className="font-medium">Career goal:</span> {r.careerGoalSnapshot}</p>}
                    {r.message && <p className="mt-2 text-sm text-slate-600">“{r.message}”</p>}
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle[r.status]}`}>
                    <Clock3 size={14} /> PENDING
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" disabled={actingId === r.id} onClick={() => act(r.id, "ACCEPTED")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                    <CheckCircle2 size={16} /> Accept
                  </button>
                  <button type="button" disabled={actingId === r.id} onClick={() => act(r.id, "REJECTED")} className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60">
                    <XCircle size={16} /> Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">All Requests</h2>
        {items.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No mentorship requests yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {items.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div>
                  <p className="font-semibold text-slate-900">{r.studentName}</p>
                  <p className="text-sm text-slate-500">{r.careerGoalSnapshot || "Mentorship request"}{r.studentDepartment ? ` · ${r.studentDepartment}` : ""}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle[r.status] || ""}`}>{r.status}</span>
                  {(r.status === "ACCEPTED" || r.status === "COMPLETED") && (
                    <Link to={`/alumni/dashboard/mentorship/${r.id}`} className="rounded-xl bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                      Open
                    </Link>
                  )}
                  {r.status === "ACCEPTED" && (
                    <button type="button" disabled={actingId === r.id} onClick={() => act(r.id, "COMPLETED")} className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60">
                      <CheckCheck size={14} /> Mark completed
                    </button>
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
