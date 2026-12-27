import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import alumniService from "../../../services/alumniService";
import Loader from "../../../components/common/Loader";

function DistributionCard({ title, data = {} }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...entries.map(([, count]) => count));

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>

      {entries.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">No verified alumni data yet.</p>
      ) : (
        <div className="mt-5 space-y-4">
          {entries.map(([label, count]) => (
            <div key={label}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">{label}</span>
                <span className="text-slate-500">{count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-700"
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    alumniService
      .getAdminStats()
      .then(setStats)
      .catch(() => toast.error("Unable to load analytics."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Platform Analytics</h1>
        <p className="mt-2 text-slate-500">
          Verified alumni distribution across departments, batches and
          industries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <DistributionCard
          title="Department-wise Alumni"
          data={stats?.departmentWiseAlumni}
        />
        <DistributionCard
          title="Batch-wise Alumni"
          data={stats?.batchWiseAlumni}
        />
        <DistributionCard
          title="Industry-wise Alumni"
          data={stats?.industryWiseAlumni}
        />
      </div>
    </div>
  );
}
