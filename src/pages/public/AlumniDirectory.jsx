import { useEffect, useState } from "react";
import { Users, GraduationCap, Search, RefreshCw } from "lucide-react";
import AlumniCard from "../../components/alumni/AlumniCard";
import AlumniFilters from "../../components/alumni/AlumniFilters";
import Pagination from "../../components/common/Pagination";
import Loader from "../../components/common/Loader";
import alumniService from "../../services/alumniService";

const PAGE_SIZE = 6;

const initialFilters = {
  search: "",
  department: "",
  graduationYear: "",
  location: "",
};

const currentYear = new Date().getFullYear();
const graduationYears = Array.from(
  { length: Math.max(1, currentYear - 1975 + 1) },
  (_, index) => currentYear - index
);

export default function AlumniDirectory() {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(0);
  const [directory, setDirectory] = useState({
    content: [],
    totalElements: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError("");

      alumniService
        .getDirectory({ ...filters, page, size: PAGE_SIZE })
        .then((response) => {
          if (!active) return;
          setDirectory(
            response?.content
              ? response
              : { content: [], totalElements: 0, totalPages: 0 }
          );
        })
        .catch((err) => {
          if (!active) return;
          setError(
            err.response?.data?.message ||
              "Unable to load the alumni directory. Please check that the backend server is running."
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, page]);

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters);
    setPage(0);
  };

  const handleReset = () => {
    setFilters({ ...initialFilters });
    setPage(0);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-blue-700 to-indigo-800 px-4 py-14 text-white sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/15 p-3">
              <GraduationCap size={30} />
            </div>
            <span className="text-sm font-semibold uppercase tracking-wider text-blue-100">
              AlumniConnect Community
            </span>
          </div>

          <h1 className="mt-6 text-3xl font-bold sm:text-4xl lg:text-5xl">
            Discover Our Alumni
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-blue-100">
            Connect with verified graduates, explore their career journeys,
            and discover opportunities within your alumni network.
          </p>

          <div className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
            <Users size={20} />
            <span className="font-semibold">
              {directory.totalElements} alumni found
            </span>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <AlumniFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
          graduationYears={graduationYears}
        />

        <div className="mb-5 mt-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Alumni Directory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Explore verified professionals from different graduating batches.
            </p>
          </div>

          {directory.totalPages > 0 && (
            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700">
              Page {page + 1} of {Math.max(1, directory.totalPages)}
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
            <RefreshCw size={32} className="mx-auto text-red-500" />
            <h3 className="mt-4 text-lg font-semibold text-red-800">
              Could not load alumni
            </h3>
            <p className="mt-2 text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => setFilters({ ...filters })}
              className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        ) : directory.content.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {directory.content.map((alumni) => (
              <AlumniCard key={alumni.id} alumni={alumni} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <Search size={36} className="mx-auto text-slate-400" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No alumni found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 rounded-xl bg-blue-700 px-5 py-2.5 font-semibold text-white hover:bg-blue-800"
            >
              Clear filters
            </button>
          </div>
        )}

        <Pagination
          page={page}
          totalPages={directory.totalPages}
          onPageChange={setPage}
        />
      </main>
    </div>
  );
}
