import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import alumniService from "../../../services/alumniService";
import Loader from "../../../components/common/Loader";

export default function AdminVerifications() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState(null);

  const load = () => {
    alumniService
      .getPendingVerifications()
      .then(setRequests)
      .catch(() => toast.error("Unable to load verification requests."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function review(userId, status) {
    setReviewingId(userId);
    try {
      await alumniService.reviewVerification(userId, status);
      toast.success(`Request ${status.toLowerCase()}.`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update status.");
    } finally {
      setReviewingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Alumni Verifications</h1>
        <p className="mt-2 text-slate-500">
          Only verified alumni appear in the public directory.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader />
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          All verification requests have been reviewed.
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <div
              key={request.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <h2 className="font-bold text-slate-900">{request.fullName}</h2>
                <p className="mt-1 text-sm text-slate-600">{request.email}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Department: {request.department || "N/A"} · Graduation Year:{" "}
                  {request.graduationYear || "N/A"} · College Code:{" "}
                  {request.collegeCode || "N/A"}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={reviewingId === request.id}
                  onClick={() => review(request.id, "VERIFIED")}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={reviewingId === request.id}
                  onClick={() => review(request.id, "REJECTED")}
                  className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
