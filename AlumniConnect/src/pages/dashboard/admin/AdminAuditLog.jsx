import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { History, ShieldCheck } from "lucide-react";
import Loader from "../../../components/common/Loader";
import moderationService from "../../../services/moderationService";

export default function AdminAuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    moderationService
      .getAuditLogs()
      .then((data) => setLogs(data || []))
      .catch(() => toast.error("Unable to load audit log."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Admin Audit Log</h1>
        <p className="mt-2 text-slate-500">
          Track verification decisions, content moderation, embedding cache refreshes and story consent actions.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader />
        </div>
      ) : logs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          <History size={30} className="mx-auto mb-3 text-slate-300" />
          No admin actions recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">When</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Actor</th>
                <th className="px-5 py-3.5">Target</th>
                <th className="px-5 py-3.5">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 text-xs whitespace-nowrap text-slate-500">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : "—"}
                  </td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      <ShieldCheck size={13} /> {log.action}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-700">
                    {log.actorEmail || "system"}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-700">
                    {log.targetType || "—"}
                    {log.targetId != null ? ` #${log.targetId}` : ""}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">{log.detail || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
