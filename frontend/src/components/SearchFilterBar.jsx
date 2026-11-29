import { Search, X } from "lucide-react";

export default function SearchFilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  statusOptions = ["All", "Pending", "Submitted", "Overdue"],
  typeFilter,
  onTypeChange,
  sortOrder,
  onSortChange,
  placeholder = "Search by title or description...",
}) {
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== "All" ||
    (typeFilter && typeFilter !== "All");

  const handleClear = () => {
    onSearchChange("");
    onStatusChange("All");
    if (onTypeChange) onTypeChange("All");
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col lg:flex-row gap-3">
      <div className="flex-1 relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search assignments"
          className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-9 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
          className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
        >
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option === "All" ? "All Statuses" : option}
            </option>
          ))}
        </select>

        {onTypeChange && (
          <select
            value={typeFilter}
            onChange={(e) => onTypeChange(e.target.value)}
            aria-label="Filter by submission type"
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="All">All Types</option>
            <option value="Individual">Individual</option>
            <option value="Group">Group</option>
          </select>
        )}

        {onSortChange && (
          <select
            value={sortOrder}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort by deadline"
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="asc">Deadline: Soonest</option>
            <option value="desc">Deadline: Latest</option>
          </select>
        )}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}