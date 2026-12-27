import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import notificationService from "../../services/notificationService";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  const load = async () => {
    try {
      const [list, count] = await Promise.all([
        notificationService.getAll(),
        notificationService.getUnreadCount(),
      ]);
      setItems(Array.isArray(list) ? list : []);
      setUnread(typeof count === "number" ? count : 0);
    } catch {
      // keep silent for unauth/public contexts
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  const handleOpen = async () => {
    const next = !open;
    setOpen(next);
    if (next) await load();
  };

  const markAll = async () => {
    try {
      await notificationService.markAllRead();
      await load();
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-50 hover:text-blue-700"
      >
        <Bell size={19} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-700 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
            <button type="button" onClick={markAll} title="Mark all read" className="text-slate-400 hover:text-blue-700">
              <CheckCheck size={17} />
            </button>
          </div>

          {items.length ? (
            <ul className="max-h-72 space-y-2 overflow-y-auto">
              {items.map((n) => (
                <li
                  key={n.id}
                  className={`rounded-xl p-3 text-sm ${n.read ? "bg-slate-50 text-slate-600" : "bg-blue-50 text-slate-800"}`}
                >
                  <p className="font-medium">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-slate-500">
              You're all caught up. New updates will appear here.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
