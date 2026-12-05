import React from 'react';
import { Search, AlertCircle, PlusCircle, Frown } from 'lucide-react';
import { Report } from '../types/index.ts';
import { ReportCard } from '../components/ReportCard.tsx';
import { SearchFilters, FilterState } from '../components/SearchFilters.tsx';

interface SearchPageProps {
  reports: Report[];
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onViewDetails: (report: Report) => void;
  onPrintPoster: (report: Report) => void;
  onOpenReportMissing: () => void;
  onOpenReportFound: () => void;
  isLoading: boolean;
}

export const SearchPage: React.FC<SearchPageProps> = ({
  reports,
  filters,
  onFilterChange,
  onResetFilters,
  onViewDetails,
  onPrintPoster,
  onOpenReportMissing,
  onOpenReportFound,
  isLoading,
}) => {
  // Client-side age categorization filter helper
  const filteredReports = reports.filter((r) => {
    if (filters.ageCategory && filters.ageCategory !== 'all') {
      if (filters.ageCategory === 'child' && r.age > 12) return false;
      if (filters.ageCategory === 'teen' && (r.age < 13 || r.age > 17)) return false;
      if (filters.ageCategory === 'adult' && (r.age < 18 || r.age > 59)) return false;
      if (filters.ageCategory === 'elderly' && r.age < 60) return false;
    }
    return true;
  });

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 xl:px-10 py-9 sm:py-12 space-y-8 animate-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] uppercase text-blue-700 mb-2">Community case directory</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
            Find a person
          </h1>
          <p className="text-sm sm:text-base text-slate-500 mt-2">
            Search by name, age, gender, location, status, or report type.
          </p>
        </div>

        {/* Quick Report Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenReportMissing}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>Report missing</span>
          </button>

          <button
            onClick={onOpenReportFound}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-emerald-700 bg-white hover:bg-emerald-50 border border-emerald-200 flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <PlusCircle className="w-4 h-4 text-emerald-600" />
            <span>Report found</span>
          </button>
        </div>
      </div>

      {/* Filter Component */}
      <SearchFilters
        filters={filters}
        onFilterChange={onFilterChange}
        onReset={onResetFilters}
        totalResults={filteredReports.length}
      />

      {/* Results Section */}
      {isLoading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-600">Loading reports...</p>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="surface-card mx-auto max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <Frown className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-800">No matching reports found</h3>
            <p className="text-xs text-slate-500 mt-1">
              Try different search terms, clear one or more filters, or check the spelling of the location.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2">
            <button
              onClick={onResetFilters}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
            >
              Clear filters
            </button>
            <button
              onClick={onOpenReportMissing}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors"
            >
              Report a missing person
            </button>
          </div>
        </div>
      ) : (
        <div className="stagger-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredReports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onViewDetails={onViewDetails}
              onPrintPoster={onPrintPoster}
            />
          ))}
        </div>
      )}
    </div>
  );
};
