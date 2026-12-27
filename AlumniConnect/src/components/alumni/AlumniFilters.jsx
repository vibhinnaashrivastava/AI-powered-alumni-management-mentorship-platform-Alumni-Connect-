
import { Search, SlidersHorizontal, X } from "lucide-react";

const departments = [
  "CSE",
  "IT",
  "ECE",
  "EE",
  "ME",
  "CE",
  "OTHER",
];

export default function AlumniFilters({
  filters,
  onFilterChange,
  onReset,
  graduationYears = [],
}) {
  const handleChange = (e) => {
    onFilterChange({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const hasFilters = Object.values(filters).some(
    (value) => String(value ?? "").trim() !== ""
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={20} className="text-blue-700" />
          <h2 className="text-lg font-bold text-slate-900">
            Find Alumni
          </h2>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-900"
          >
            <X size={16} />
            Clear filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Search */}
        <div className="sm:col-span-2 lg:col-span-1">
          <label
            htmlFor="search"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Search alumni
          </label>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="search"
              name="search"
              type="search"
              value={filters.search ?? ""}
              onChange={handleChange}
              placeholder="Name, company, skill..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Department */}
        <div>
          <label
            htmlFor="department"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Department
          </label>

          <select
            id="department"
            name="department"
            value={filters.department ?? ""}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
          >
            <option value="">All departments</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>

        {/* Graduation year */}
        <div>
          <label
            htmlFor="graduationYear"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Graduation year
          </label>

          <select
            id="graduationYear"
            name="graduationYear"
            value={filters.graduationYear ?? ""}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
          >
            <option value="">All years</option>
            {graduationYears.map((year) => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </select>
        </div>

        {/* Location */}
        <div>
          <label
            htmlFor="location"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Location
          </label>

          <input
            id="location"
            name="location"
            type="text"
            value={filters.location ?? ""}
            onChange={handleChange}
            placeholder="e.g. Bengaluru"
            className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
          />
        </div>
      </div>
    </section>
  );
}
