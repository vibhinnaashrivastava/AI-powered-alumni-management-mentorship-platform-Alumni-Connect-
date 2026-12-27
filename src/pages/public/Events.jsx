import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Clock, PlusCircle, Users } from "lucide-react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import eventService from "../../services/eventService";
import { useAuth } from "../../context/auth";
import Loader from "../../components/common/Loader";

const emptyForm = { title: "", description: "", category: "Meetup", location: "", mode: "OFFLINE", startAt: "", endAt: "" };

export default function Events() {
  const { user, isAuthenticated } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [actingId, setActingId] = useState(null);

  const canCreate = ["ADMIN", "FACULTY", "ALUMNI"].includes(user?.role);

  const load = async () => {
    setLoading(true);
    try {
      const data = await eventService.list();
      setEvents(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const create = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Title is required.");
    setSaving(true);
    try {
      const payload = {
        ...form,
        startAt: form.startAt ? new Date(form.startAt).toISOString() : null,
        endAt: form.endAt ? new Date(form.endAt).toISOString() : null,
      };
      await eventService.create(payload);
      toast.success("Event created.");
      setForm(emptyForm);
      setShowForm(false);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create event.");
    } finally {
      setSaving(false);
    }
  };

  const toggleRsvp = async (ev) => {
    if (!isAuthenticated) return toast.error("Please login to RSVP.");
    setActingId(ev.id);
    try {
      if (ev.registered) {
        await eventService.cancelRsvp(ev.id);
        toast.success("RSVP cancelled.");
      } else {
        await eventService.rsvp(ev.id);
        toast.success("RSVP confirmed.");
      }
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update RSVP.");
    } finally {
      setActingId(null);
    }
  };

  const fmt = (v) => {
    if (!v) return "To be announced";
    const d = new Date(v);
    return isNaN(d.getTime()) ? "To be announced" : d.toLocaleString();
  };

  return (
    <section className="min-h-screen bg-slate-50">
      <div className="bg-[#0B1739] px-5 py-16 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4">
          <div>
            <CalendarDays size={36} className="text-blue-300" />
            <h1 className="mt-4 text-4xl font-bold">Events & Reunions</h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-300">
              Reconnect with classmates, attend workshops, and participate in college community events.
            </p>
          </div>
          {canCreate && (
            <button type="button" onClick={() => setShowForm((v) => !v)} className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-800 hover:bg-blue-50">
              <PlusCircle size={17} /> {showForm ? "Close" : "Create Event"}
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        {showForm && canCreate && (
          <form onSubmit={create} className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Create Event</h2>
            <p className="mt-1 text-sm text-slate-500">Admin/Faculty/Alumni can publish events for the community.</p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input name="title" value={form.title} onChange={onChange} placeholder="Event title *" className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" required />
              <input name="category" value={form.category} onChange={onChange} placeholder="Category (Workshop/Meetup/Reunion)" className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <input name="location" value={form.location} onChange={onChange} placeholder="Location" className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <select name="mode" value={form.mode} onChange={onChange} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500">
                <option value="OFFLINE">Offline</option>
                <option value="ONLINE">Online</option>
                <option value="HYBRID">Hybrid</option>
              </select>
              <label className="text-sm text-slate-600">Start
                <input type="datetime-local" name="startAt" value={form.startAt} onChange={onChange} className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" />
              </label>
              <label className="text-sm text-slate-600">End
                <input type="datetime-local" name="endAt" value={form.endAt} onChange={onChange} className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" />
              </label>
              <textarea name="description" value={form.description} onChange={onChange} placeholder="Description" rows={3} className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 sm:col-span-2" />
            </div>
            <div className="mt-4 flex justify-end">
              <button type="submit" disabled={saving} className="cursor-pointer rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                {saving ? "Creating..." : "Create Event"}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="flex justify-center py-10"><Loader /></div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            No events yet. {canCreate ? "Create the first event." : "Check back soon."}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map((ev) => (
              <article key={ev.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {ev.category || "Event"}
                  </span>
                  <span className="text-xs text-slate-500">{ev.mode || ""}</span>
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-900">{ev.title}</h2>
                {ev.description && <p className="mt-2 text-sm leading-6 text-slate-600">{ev.description}</p>}

                <div className="mt-5 space-y-2 text-sm text-slate-600">
                  <p className="flex items-center gap-2"><CalendarDays size={16} className="text-blue-700" /> {fmt(ev.startAt)}</p>
                  <p className="flex items-center gap-2"><Clock size={16} className="text-blue-700" /> {ev.endAt ? fmt(ev.endAt) : "End time TBA"}</p>
                  <p className="flex items-center gap-2"><MapPin size={16} className="text-blue-700" /> {ev.location || "Location TBA"}</p>
                  <p className="flex items-center gap-2"><Users size={16} className="text-blue-700" /> {ev.registrationCount ?? 0} registered</p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">By {ev.createdByName || "Institution"}</p>
                  {isAuthenticated ? (
                    <button
                      type="button"
                      disabled={actingId === ev.id}
                      onClick={() => toggleRsvp(ev)}
                      className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60 ${ev.registered ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50" : "bg-blue-700 text-white hover:bg-blue-800"}`}
                    >
                      {actingId === ev.id ? "..." : ev.registered ? "Cancel RSVP" : "RSVP"}
                    </button>
                  ) : (
                    <Link to="/login" className="rounded-xl border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">Login to RSVP</Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
