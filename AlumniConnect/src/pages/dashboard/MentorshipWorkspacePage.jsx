import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Send, CheckCircle2, Clock3 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/auth";
import mentorshipService from "../../services/mentorshipService";
import Loader from "../../components/common/Loader";

export default function MentorshipWorkspacePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const isAlumni = user?.role === "ALUMNI";
  const backTo = isAlumni ? "/alumni/dashboard/mentorship" : "/student/dashboard/mentorship";

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [r, m] = await Promise.all([
        mentorshipService.getRequest(id),
        mentorshipService.getMessages(id),
      ]);
      setRequest(r);
      setMessages(Array.isArray(m) ? m : []);
    } catch (e) {
      if (!silent) toast.error(e.response?.data?.message || "Could not load mentorship workspace.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]); // eslint-disable-line
  useEffect(() => {
    const t = setInterval(() => load(true), 10000);
    return () => clearInterval(t);
  }, [id]); // eslint-disable-line

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      await mentorshipService.sendMessage(id, { message: text.trim() });
      setText("");
      await load(true);
    } catch (e2) {
      toast.error(e2.response?.data?.message || "Could not send message.");
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Loader /></div>;
  if (!request) return <div className="text-sm text-slate-500">Request not found.</div>;

  const otherName = isAlumni ? request.studentName : request.alumniName;
  const canChat = request.status === "ACCEPTED";

  return (
    <div className="space-y-6">
      <Link to={backTo} className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline">
        <ArrowLeft size={16} /> Back
      </Link>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Mentorship Workspace</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{otherName}</h1>
            <p className="mt-1 text-sm text-slate-500">
              {isAlumni ? request.studentEmail : (request.alumniCurrentJobTitle || "Alumni") + (request.alumniCompany ? ` at ${request.alumniCompany}` : "")}
            </p>
            {request.careerGoalSnapshot && <p className="mt-2 text-sm text-slate-700"><span className="font-medium">Career goal:</span> {request.careerGoalSnapshot}</p>}
          </div>
          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${request.status === "ACCEPTED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : request.status === "PENDING" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-slate-50 text-slate-700 border-slate-200"}`}>
            {request.status === "ACCEPTED" ? <CheckCircle2 size={14} /> : <Clock3 size={14} />} {request.status}
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="font-bold text-slate-900">Career Guidance Messages</h2>
          <p className="mt-1 text-sm text-slate-500">
            {canChat ? "Chat is enabled because this mentorship is ACCEPTED." : "Chat unlocks after the alumni accepts the request."}
          </p>
        </div>

        <div className="max-h-[420px] space-y-3 overflow-y-auto bg-slate-50 px-6 py-5">
          {messages.length === 0 ? (
            <p className="text-center text-sm text-slate-500">No messages yet. {canChat ? "Start the conversation." : ""}</p>
          ) : messages.map((m) => {
            const mine = m.senderUserId === user?.id;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${mine ? "bg-blue-700 text-white" : "bg-white border border-slate-200 text-slate-800"}`}>
                  <p className={`text-[11px] font-semibold ${mine ? "text-blue-100" : "text-slate-500"}`}>{m.senderName}</p>
                  <p className="mt-1 whitespace-pre-wrap leading-6">{m.message}</p>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={send} className="border-t border-slate-100 p-4">
          <div className="flex gap-3">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={!canChat || sending}
              placeholder={canChat ? "Write a guidance message..." : "Waiting for acceptance..."}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-50"
            />
            <button type="submit" disabled={!canChat || sending || !text.trim()} className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60">
              <Send size={16} /> Send
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
